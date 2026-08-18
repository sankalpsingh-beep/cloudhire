\# 🚀 CloudHire



> AI-powered job application tracker built with React, Node.js, MongoDB, AWS and Gemini AI.



CloudHire is a full-stack job application management platform that helps job seekers organize applications, track interview progress, monitor response rates, and analyze their resume against job descriptions using Gemini AI.



\---



\## ✨ Features



\### 📊 Application Dashboard

\- Track total job applications

\- Monitor interviews and offers

\- Calculate application response rate

\- View recent applications

\- Track application status

\- Delete applications



\### 🔐 Authentication

\- User registration and login

\- Password hashing with bcrypt

\- JWT-based authentication

\- Protected application and AI routes



\### 🤖 AI Resume Matcher

\- Compare resume with a job description

\- Generate an AI-powered match score

\- Identify matching skills

\- Identify missing skills

\- Highlight candidate strengths

\- Suggest improvements

\- Generate recruiter-style assessment



\### 💼 Application Management

Each application can contain:



\- Company

\- Job role

\- Application status

\- Applied date

\- Job URL

\- Notes



Supported statuses:



`Applied` · `Interview` · `Offer` · `Rejected`



\---



\## 🛠️ Tech Stack



\### Frontend

\- React.js

\- Vite

\- JavaScript

\- CSS



\### Backend

\- Node.js

\- Express.js

\- REST APIs

\- JWT Authentication

\- bcrypt



\### Database

\- MongoDB

\- Mongoose



\### AI

\- Google Gemini API

\- Gemini 2.5 Flash



\### Cloud

\- AWS Lambda

\- AWS API Gateway

\- AWS Amplify



\### Development Tools

\- Git

\- GitHub

\- Postman

\- VS Code



\---



\## 🏗️ Architecture



```text

&#x20;                        ┌─────────────────┐

&#x20;                        │     React       │

&#x20;                        │    Frontend     │

&#x20;                        └────────┬────────┘

&#x20;                                 │

&#x20;                                 ▼

&#x20;                        ┌─────────────────┐

&#x20;                        │  API Gateway    │

&#x20;                        └────────┬────────┘

&#x20;                                 │

&#x20;                                 ▼

&#x20;                        ┌─────────────────┐

&#x20;                        │   AWS Lambda    │

&#x20;                        │ Node + Express  │

&#x20;                        └───────┬─┬───────┘

&#x20;                                │ │

&#x20;                   ┌────────────┘ └────────────┐

&#x20;                   ▼                           ▼

&#x20;            ┌─────────────┐             ┌─────────────┐

&#x20;            │   MongoDB   │             │   Gemini    │

&#x20;            │    Atlas    │             │     AI      │

&#x20;            └─────────────┘             └─────────────┘

