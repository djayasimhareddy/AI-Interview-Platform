# AI Interview Platform

An advanced, real-time AI-driven interview platform designed to simulate realistic interview scenarios, assess candidates, and provide actionable feedback.

## 🚀 Features

- **Real-Time AI Interviews:** Experience seamless, interactive interviews powered by Google GenAI (`@google/genai`).
- **Resume Parsing:** Upload your resume (PDF) and the AI will tailor the interview questions based on your experience and skills using `pdf-parse` and `multer`.
- **Live Communication:** Low-latency real-time interactions facilitated by WebSockets (`socket.io`).
- **Authentication & Security:** Secure user authentication using JWT (`jsonwebtoken`) and encrypted passwords (`bcryptjs`).
- **Interactive Dashboard:** Beautiful and responsive UI built with React, Vite, and Tailwind CSS.
- **Analytics & Insights:** Visual feedback and performance metrics powered by `recharts`.
- **Database:** MongoDB integration via `mongoose` (with `mongodb-memory-server` for easy testing and development).


## 💻 Tech Stack

### Frontend
- **Framework:** React 19 with Vite
- **Styling:** Tailwind CSS v4
- **Icons:** Lucide React
- **Routing:** React Router v7
- **State/Data:** Axios
- **WebSockets:** Socket.io-client
- **Charts:** Recharts

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (Mongoose)
- **AI Integration:** Google GenAI
- **WebSockets:** Socket.io
- **File Handling:** Multer, PDF-Parse
- **Auth:** JWT, Bcrypt.js



## 🤝 Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create. Any contributions you make are **greatly appreciated**.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.
