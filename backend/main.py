
import os
import base64
import binascii
import re
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from groq import Groq, APIError
from supabase import create_client, Client

# AWS Strands imports
try:
    from strands import Agent
    from strands.models.openai import OpenAIModel

    STRANDS_AVAILABLE = True
except ImportError:
    Agent = None
    OpenAIModel = None
    STRANDS_AVAILABLE = False


# =====================================================
# CONFIGURATION
# =====================================================

load_dotenv()

app = FastAPI(title="Festive Food AI")

frontend_origin = os.getenv(
    "FRONTEND_ORIGIN",
    "https://festive-food-ai.vercel.app",
).rstrip("/")

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    frontend_origin,
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Groq configuration
api_key = os.getenv("GROQ_API_KEY")
client = Groq(api_key=api_key) if api_key else None

GROQ_BASE_URL = "https://api.groq.com/openai/v1"

TEXT_MODEL = "openai/gpt-oss-120b"
VISION_MODEL = "qwen/qwen3.8-27b"

# Supabase configuration
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")

if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
    raise RuntimeError(
        "SUPABASE_URL or SUPABASE_SECRET_KEY is missing. "
        "Check your backend environment variables."
    )

supabase: Client = create_client(
    SUPABASE_URL,
    SUPABASE_SECRET_KEY,
)

security = HTTPBearer(auto_error=False)


# =====================================================
# REQUEST MODELS
# =====================================================

class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(min_length=5, max_length=254)
    password: str = Field(min_length=1, max_length=128)


class RecipeRequest(BaseModel):
    ingredients: str = Field(min_length=1, max_length=2000)


class SaveRecipeRequest(BaseModel):
    ingredients: str
    recipe: str
    recipe_name: Optional[str] = None
    prep_time: Optional[int] = 0


class FavoriteRequest(BaseModel):
    recipe_name: str


class ImageRecipeRequest(BaseModel):
    image_data: str = Field(min_length=1, max_length=12_000_000)
    extra_note: str = Field(default="", max_length=500)


class CookingAssistantRequest(BaseModel):
    question: str = Field(min_length=1, max_length=1000)
    recipe_context: str = Field(default="", max_length=5000)
    current_step: str = Field(default="", max_length=1000)


# =====================================================
# GENERAL HELPERS
# =====================================================

def validate_email(email: str):
    email = email.strip().lower()

    if not re.fullmatch(
        r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}",
        email,
    ):
        raise HTTPException(
            status_code=400,
            detail="Please enter a valid email address.",
        )

    return email


def get_auth_user_data(user):
    metadata = user.user_metadata or {}

    return {
        "id": str(user.id),
        "name": metadata.get("name") or metadata.get("full_name") or "",
        "email": user.email,
    }


def get_profile(user):
    result = (
        supabase.table("profiles")
        .select("*")
        .eq("id", str(user.id))
        .limit(1)
        .execute()
    )

    if result.data:
        return result.data[0]

    user_data = get_auth_user_data(user)

    return {
        "id": user_data["id"],
        "name": user_data["name"],
        "email": user_data["email"],
        "created_at": getattr(user, "created_at", None),
    }


# =====================================================
# SUPABASE AUTHENTICATION
# =====================================================

def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
):
    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Please log in to continue.",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        access_token = credentials.credentials
        auth_response = supabase.auth.get_user(access_token)

        user = auth_response.user

        if user is None:
            raise HTTPException(
                status_code=401,
                detail="User account not found.",
            )

        profile = get_profile(user)

        return {
            "id": str(user.id),
            "name": profile.get("name") or "",
            "email": user.email,
            "created_at": profile.get("created_at"),
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Supabase authentication error:", str(error))

        raise HTTPException(
            status_code=401,
            detail="Your session is invalid or expired. Please log in again.",
        )


# =====================================================
# REGISTRATION
# =====================================================

@app.post("/auth/register")
def register(request: RegisterRequest):
    name = request.name.strip()
    email = validate_email(request.email)

    if len(name) < 2:
        raise HTTPException(
            status_code=400,
            detail="Please enter your full name.",
        )

    try:
        response = supabase.auth.sign_up({
            "email": email,
            "password": request.password,
            "options": {
                "data": {
                    "name": name,
                }
            },
        })

        user = response.user
        session = response.session

        if user is None:
            raise HTTPException(
                status_code=400,
                detail="Registration failed. Please try again.",
            )

        if session is None:
            raise HTTPException(
                status_code=403,
                detail=(
                    "Account created, but email confirmation is required. "
                    "Check your Supabase email confirmation settings."
                ),
            )

        profile_data = {
            "id": str(user.id),
            "name": name,
            "email": email,
        }

        supabase.table("profiles").upsert(profile_data).execute()

        return {
            "success": True,
            "message": "Account created successfully!",
            "access_token": session.access_token,
            "token_type": "bearer",
            "user": {
                "id": str(user.id),
                "name": name,
                "email": email,
            },
        }

    except HTTPException:
        raise

    except Exception as error:
        error_message = str(error)
        print("Registration error:", error_message)

        if (
            "already registered" in error_message.lower()
            or "already exists" in error_message.lower()
            or "user already registered" in error_message.lower()
        ):
            raise HTTPException(
                status_code=409,
                detail="An account with this email already exists.",
            )

        raise HTTPException(
            status_code=400,
            detail="Registration failed. Please check your details and try again.",
        )


# =====================================================
# LOGIN
# =====================================================

@app.post("/auth/login")
def login(request: LoginRequest):
    email = validate_email(request.email)

    try:
        response = supabase.auth.sign_in_with_password({
            "email": email,
            "password": request.password,
        })

        user = response.user
        session = response.session

        if user is None or session is None:
            raise HTTPException(
                status_code=401,
                detail="Incorrect email or password.",
            )

        profile = get_profile(user)

        return {
            "success": True,
            "message": "Login successful!",
            "access_token": session.access_token,
            "token_type": "bearer",
            "user": {
                "id": str(user.id),
                "name": profile.get("name") or "",
                "email": user.email,
            },
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Login error:", str(error))

        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password.",
        )


# =====================================================
# CURRENT USER
# =====================================================

@app.get("/auth/me")
def get_me(current_user: dict = Depends(get_current_user)):
    return {
        "success": True,
        "user": current_user,
    }


# =====================================================
# AI HELPERS - AWS STRANDS AGENTS + GROQ
# =====================================================

def require_client():
    if client is None:
        raise HTTPException(
            status_code=500,
            detail="Groq API key is missing. Check your backend environment variables.",
        )


def run_ai_agent(
    system_prompt: str,
    user_prompt: str,
    max_tokens: int = 1000,
    temperature: float = 0.5,
):
    require_client()

    try:
        if STRANDS_AVAILABLE:
            # AWS Strands Agent using Groq as the model provider
            model = OpenAIModel(
                client_args={
                    "api_key": api_key,
                    "base_url": GROQ_BASE_URL,
                },
                model_id=TEXT_MODEL,
                params={
                    "max_tokens": max_tokens,
                    "temperature": temperature,
                },
            )

            agent = Agent(
                model=model,
                system_prompt=system_prompt,
            )

            response = agent(user_prompt)
            answer = str(response).strip()

        else:
            # Direct Groq fallback if Strands is unavailable
            response = client.chat.completions.create(
                model=TEXT_MODEL,
                messages=[
                    {
                        "role": "system",
                        "content": system_prompt,
                    },
                    {
                        "role": "user",
                        "content": user_prompt,
                    },
                ],
                temperature=temperature,
                max_tokens=max_tokens,
            )

            answer = (
                response.choices[0].message.content or ""
            ).strip()

        if not answer:
            raise HTTPException(
                status_code=502,
                detail="AI returned an empty response.",
            )

        return answer

    except HTTPException:
        raise

    except Exception as error:
        print("AI Agent Error:", str(error))

        raise HTTPException(
            status_code=502,
            detail="AI service error. Please try again.",
        )


# =====================================================
# HOME
# =====================================================

@app.get("/")
def home():
    return {
        "message": "Festive Food AI Backend is running! 🎄",
        "aws_framework": "Strands Agents",
        "database": "Supabase",
    }


# =====================================================
# HEALTH CHECK
# =====================================================

@app.get("/health")
def health():
    strands_ready = STRANDS_AVAILABLE and client is not None

    return {
        "status": "online",
        "ai_connected": client is not None,
        "strands_installed": STRANDS_AVAILABLE,
        "strands_active": strands_ready,
        "strands_used_for": [
            "recipe_generation",
            "cooking_assistant",
        ] if strands_ready else [],
        "vision_uses_strands": False,
        "text_model": TEXT_MODEL,
        "vision_model": VISION_MODEL,
        "authentication": True,
        "database": "Supabase",
    }


# =====================================================
# GENERATE RECIPE
# =====================================================

@app.post("/generate-recipe")
def generate_recipe(request: RecipeRequest):
    ingredients = request.ingredients.strip()

    if not ingredients:
        raise HTTPException(
            status_code=400,
            detail="Please enter some ingredients.",
        )

    system_prompt = """
You are Festive Food AI, a friendly professional chef.

Create ONE delicious, practical recipe using the user's available ingredients.

STRICT OUTPUT FORMAT:

🎄 RECIPE NAME

✨ Description:
Write only 1-2 short sentences.

🥕 Ingredients:
- Ingredient with quantity
- Ingredient with quantity
- Ingredient with quantity

⏱️ Preparation Time:
X minutes

🍳 Cooking Time:
X minutes

⭐ Difficulty:
Easy / Medium / Hard

👨‍🍳 Cooking Steps:
1. First simple cooking instruction.
2. Second simple cooking instruction.
3. Third simple cooking instruction.
4. Final cooking instruction.

🎅 Chef's Tip:
Give one short helpful tip.

IMPORTANT RULES:
- Keep the entire recipe concise.
- Maximum 6 ingredients where practical.
- Maximum 5 cooking steps.
- Use simple English suitable for beginners.
- Mention quantities for ingredients.
- Prefer ingredients already available to the user.
- Mention additional ingredients only when necessary.
- Give realistic preparation and cooking times.
- Never skip important cooking or food safety instructions.
- Do not add introductions, conclusions or unnecessary paragraphs.
- Do not generate multiple recipes.
- Include a festive touch when it naturally fits.
"""

    recipe = run_ai_agent(
        system_prompt=system_prompt,
        user_prompt=(
            f"My available ingredients are: {ingredients}\n"
            "Create one short, delicious recipe."
        ),
        max_tokens=1000,
        temperature=0.6,
    )

    return {
        "success": True,
        "ingredients": ingredients,
        "recipe": recipe,
    }


# =====================================================
# IMAGE ANALYSIS - IMPROVED GROQ VISION
# =====================================================

@app.post("/analyze-image")
def analyze_image(request: ImageRecipeRequest):
    require_client()

    image_data = request.image_data.strip()

    if not image_data.startswith("data:image/"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a valid image.",
        )

    try:
        header, encoded_image = image_data.split(",", 1)

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Invalid image data.",
        )

    allowed_types = {
        "data:image/jpeg;base64",
        "data:image/png;base64",
        "data:image/webp;base64",
    }

    if header.lower() not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Supported formats: JPG, PNG and WEBP.",
        )

    try:
        image_bytes = base64.b64decode(
            encoded_image,
            validate=True,
        )

    except (binascii.Error, ValueError):
        raise HTTPException(
            status_code=400,
            detail="The uploaded image could not be read.",
        )

    if not image_bytes:
        raise HTTPException(
            status_code=400,
            detail="The uploaded image is empty.",
        )

    if len(image_bytes) > 8 * 1024 * 1024:
        raise HTTPException(
            status_code=413,
            detail="Please upload an image smaller than 8 MB.",
        )

    # Keep the optional note short to reduce request size.
    extra_note = request.extra_note.strip()[:300]

    image_prompt = f"""
Analyze the uploaded food or ingredient image.

Return a concise response using these sections:

IDENTIFIED INGREDIENTS:
- List only ingredients that are visibly identifiable.
- Mark uncertain identifications as possible.

SUGGESTED RECIPE:
- Give one beginner-friendly recipe using the visible ingredients.
- Mention only essential additional ingredients.

PREPARATION TIME:
Give an estimated time.

COOKING STEPS:
Give no more than 4 short numbered steps.

CHEF'S TIP:
Give one useful short tip.

Important:
- Be honest about uncertain visual identifications.
- Do not invent ingredients that cannot be seen.
- If the image is unrelated to food, politely ask for a food image.
- Do not provide medical or food-safety guarantees.
- Keep the entire response concise.
- Do not generate multiple recipes.
"""

    if extra_note:
        image_prompt += f"\nUser's additional note: {extra_note}"

    try:
        response = client.chat.completions.create(
            model=VISION_MODEL,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You are the image-based food assistant "
                        "for Festive Food AI. Be accurate and concise."
                    ),
                },
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "text": image_prompt,
                        },
                        {
                            "type": "image_url",
                            "image_url": {
                                "url": image_data,
                            },
                        },
                    ],
                },
            ],
            temperature=0.3,

            # Reduced from the previous output allowance.
            # This helps avoid oversized output requests.
            max_tokens=500,
        )

        result = response.choices[0].message.content

        if not result:
            raise HTTPException(
                status_code=502,
                detail=(
                    "AI could not identify ingredients in this image. "
                    "Please try another clear food image."
                ),
            )

        return {
            "success": True,
            "analysis": result.strip(),
        }

    except HTTPException:
        raise

    except APIError as error:
        print("Groq Vision API Error:", str(error))

        status_code = getattr(error, "status_code", None)

        if status_code == 429:
            raise HTTPException(
                status_code=429,
                detail=(
                    "The AI image-analysis service has temporarily "
                    "reached its usage limit. Please wait a little "
                    "and try again."
                ),
            )

        raise HTTPException(
            status_code=502,
            detail=(
                "The AI image-analysis service is temporarily "
                "unavailable. Please try again."
            ),
        )

    except Exception as error:
        print("Image analysis error:", str(error))

        raise HTTPException(
            status_code=502,
            detail="Image analysis failed. Please try again.",
        )


# =====================================================
# COOKING ASSISTANT - AWS STRANDS AGENT
# =====================================================

@app.post("/cooking-assistant")
def cooking_assistant(request: CookingAssistantRequest):
    question = request.question.strip()

    if not question:
        raise HTTPException(
            status_code=400,
            detail="Please enter a cooking question.",
        )

    system_prompt = """
You are the friendly cooking assistant inside Festive Food AI.

Help beginner cooks understand recipes and cooking techniques.

Rules:
- Use simple, clear language.
- Give practical, numbered instructions when useful.
- Answer questions about substitutions, cooking methods,
  ingredient quantities and troubleshooting.
- Keep answers focused and easy to follow.
- If the user asks about the current step, explain that step.
- Mention important food safety precautions when relevant.
- Never invent exact cooking temperatures or times when uncertain.
"""

    user_prompt = f"""
Recipe:
{request.recipe_context or "No recipe supplied."}

Current cooking step:
{request.current_step or "No current step supplied."}

User's question:
{question}
"""

    answer = run_ai_agent(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        max_tokens=1000,
        temperature=0.5,
    )

    return {
        "success": True,
        "answer": answer,
    }


# =====================================================
# SAVE RECIPE
# =====================================================

@app.post("/recipes")
def save_recipe(
    request: SaveRecipeRequest,
    current_user: dict = Depends(get_current_user),
):
    ingredients = request.ingredients.strip()
    recipe = request.recipe.strip()

    recipe_name = (
        request.recipe_name.strip()
        if request.recipe_name and request.recipe_name.strip()
        else "AI Generated Recipe"
    )

    prep_time = request.prep_time or 0

    if not ingredients or not recipe:
        raise HTTPException(
            status_code=400,
            detail="Ingredients and recipe are required.",
        )

    if prep_time < 0:
        raise HTTPException(
            status_code=400,
            detail="Preparation time cannot be negative.",
        )

    try:
        result = supabase.table("recipes").insert({
            "user_id": current_user["id"],
            "recipe_name": recipe_name,
            "ingredients": ingredients,
            "recipe": recipe,
            "prep_time": prep_time,
        }).execute()

        if not result.data:
            raise HTTPException(
                status_code=500,
                detail="Recipe could not be saved.",
            )

        return {
            "success": True,
            "message": "Recipe saved successfully! 🎄",
            "id": result.data[0]["id"],
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Save recipe error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Could not save your recipe.",
        )


# =====================================================
# GET USER RECIPES
# =====================================================

@app.get("/recipes")
def get_recipes(
    current_user: dict = Depends(get_current_user),
):
    try:
        result = (
            supabase.table("recipes")
            .select("*")
            .eq("user_id", current_user["id"])
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "success": True,
            "recipes": result.data or [],
        }

    except Exception as error:
        print("Get recipes error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Could not load your saved recipes.",
        )


# =====================================================
# DELETE USER RECIPE
# =====================================================

@app.delete("/recipes/{recipe_id}")
def delete_recipe(
    recipe_id: int,
    current_user: dict = Depends(get_current_user),
):
    try:
        result = (
            supabase.table("recipes")
            .delete()
            .eq("id", recipe_id)
            .eq("user_id", current_user["id"])
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="Recipe not found.",
            )

        return {
            "success": True,
            "message": "Recipe deleted successfully.",
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Delete recipe error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Could not delete your recipe.",
        )


# =====================================================
# ADD FAVOURITE
# =====================================================

@app.post("/favorites")
def add_favorite(
    request: FavoriteRequest,
    current_user: dict = Depends(get_current_user),
):
    recipe_name = request.recipe_name.strip()

    if not recipe_name:
        raise HTTPException(
            status_code=400,
            detail="Recipe name is required.",
        )

    try:
        existing = (
            supabase.table("favorites")
            .select("id")
            .eq("user_id", current_user["id"])
            .eq("recipe_name", recipe_name)
            .limit(1)
            .execute()
        )

        if not existing.data:
            supabase.table("favorites").insert({
                "user_id": current_user["id"],
                "recipe_name": recipe_name,
            }).execute()

        return {
            "success": True,
            "message": "Added to favourites! ❤️",
            "recipe_name": recipe_name,
        }

    except Exception as error:
        print("Add favourite error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Could not add this recipe to favourites.",
        )


# =====================================================
# GET USER FAVOURITES
# =====================================================

@app.get("/favorites")
def get_favorites(
    current_user: dict = Depends(get_current_user),
):
    try:
        result = (
            supabase.table("favorites")
            .select("recipe_name, created_at")
            .eq("user_id", current_user["id"])
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "success": True,
            "favorites": result.data or [],
        }

    except Exception as error:
        print("Get favourites error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Could not load your favourites.",
        )


# =====================================================
# REMOVE FAVOURITE
# =====================================================

@app.delete("/favorites/{recipe_name}")
def remove_favorite(
    recipe_name: str,
    current_user: dict = Depends(get_current_user),
):
    try:
        result = (
            supabase.table("favorites")
            .delete()
            .eq("recipe_name", recipe_name)
            .eq("user_id", current_user["id"])
            .execute()
        )

        if not result.data:
            raise HTTPException(
                status_code=404,
                detail="Favourite recipe not found.",
            )

        return {
            "success": True,
            "message": "Removed from favourites.",
        }

    except HTTPException:
        raise

    except Exception as error:
        print("Remove favourite error:", str(error))

        raise HTTPException(
            status_code=500,
            detail="Could not remove this favourite.",
        )
