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
- SQLite

**AI Integration**
- Groq API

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

## 👨‍💻 Project

**Project Name:** Festive Food AI

**GitHub Repository:**  
https://github.com/ARAVINDHAN1924/festive-food-ai

**Developed for:** College Hackathon

---

Made with ❤️ and AI for festive cooking! 🎄