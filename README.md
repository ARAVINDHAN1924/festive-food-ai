# 🎄 Festive Food AI

Festive Food AI is an AI-powered recipe assistant that helps users discover and create delicious festive recipes using the ingredients they have available.

It makes cooking easier and more creative with AI-powered suggestions and voice assistance.

## ✨ Features

- **AI Recipe Suggestions:** Generate recipes based on available ingredients.
- **Voice Assistance:** Interact with the application using voice.
- **Traditional Recipe Conversion:** Convert traditional recipe ideas into structured recipes.
- **Add New Recipes:** Create and add your own recipes.
- **Recipe Details:** View ingredients and preparation instructions.
- **User Authentication:** Register and log in to your account.

## 🛠️ Technologies Used

**Frontend**
- React
- TypeScript
- Vite
- CSS
- Tailwind CSS

**Backend**
- Python
- FastAPI

**Database**
- Supabase
- SQLite (local recipe database file)

**AI Integration**
- AWS Strands Agents
- Groq API

## ☁️ AWS Integration

Festive Food AI uses **AWS Strands Agents**, an open-source AI agent framework developed by AWS, to orchestrate AI-powered recipe generation and cooking assistance.

### How AWS Strands Agents is Used

- Helps build and orchestrate AI agent workflows.
- Processes user requests for recipe generation.
- Supports AI-powered cooking assistance.
- Connects with Groq through an OpenAI-compatible model interface.

### AI Model Provider

**Groq API** provides the language model used by the AI agent to generate recipe suggestions and responses.

### System Architecture

1. Users interact with the React frontend.
2. The frontend sends requests to the FastAPI backend.
3. AWS Strands Agents orchestrates the AI workflow.
4. Groq API provides AI model responses.
5. Supabase manages user authentication and saved application data.

**Note:** AWS Strands Agents is used as an AI framework. The application is not currently hosted on AWS.

## 📁 Project Structure

```text
festive-food-ai/
│
├── backend/
│   ├── main.py
│   └── recipes.db
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   ├── AIKitchenTools.tsx
│   ├── App.tsx
│   ├── App.css
│   ├── AuthModal.tsx
│   ├── RecipeDetails.tsx
│   ├── index.css
│   └── main.tsx
│
├── .gitignore
├── README.md
├── package.json
├── package-lock.json
└── vite.config.ts
```

## 🚀 Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/ARAVINDHAN1924/festive-food-ai.git
```

### 2. Open the project

```bash
cd festive-food-ai
```

### 3. Install frontend dependencies

```bash
npm install
```

### 4. Start the frontend

```bash
npm run dev
```

### 5. Start the backend

Open another terminal:

```bash
cd backend
```

Activate your Python virtual environment and install the backend dependencies.

Create a `.env` file and configure your required API credentials.

Start the FastAPI server using:

```bash
uvicorn main:app --reload --port 8000
```

## 🔐 Environment Variables

Keep your API keys and credentials in your local `.env` file.

Never upload private API keys or credentials to GitHub.

## 🎯 Project Goal

Our goal is to make festive cooking easier, more enjoyable and accessible by combining artificial intelligence with creative recipe suggestions.

## 📚 References

- AWS Strands Agents: https://strandsagents.com/
- AWS Documentation: https://docs.aws.amazon.com/
- Groq: https://groq.com/
- Supabase: https://supabase.com/

## 👨‍💻 Project

**Project Name:** Festive Food AI

**GitHub Repository:**  
https://github.com/ARAVINDHAN1924/festive-food-ai

**Developed for:** College Hackathon

---

Made with ❤️ and AI for festive cooking! 🎄