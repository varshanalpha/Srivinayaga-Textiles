
<div align="center">

# ✨ SRI VINAYAGA TEXTILES

### Premium Textile Business Website & Customer Enquiry Platform

A modern digital experience combining traditional Indian textile aesthetics with modern full-stack engineering.

<br/>

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=FFD62E)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)
![Resend](https://img.shields.io/badge/Resend-000000?style=for-the-badge&logo=resend&logoColor=white)

<br/>

**Responsive Design · Secure Authentication · Serverless Backend · Email Automation**

</div>

---

## 📑 Table of Contents

- [Overview](#-project-overview)
- [Features](#-key-features)
- [Website Sections](#-website-sections)
- [Technology Stack](#-technology-stack)
- [Architecture](#-system-architecture)
- [Contact Enquiry Workflow](#-contact-enquiry-workflow)
- [Authentication](#-authentication-system)
- [Installation](#-installation--setup)
- [Environment Configuration](#-environment-configuration)
- [Deployment](#-deployment)
- [Future Improvements](#-future-improvements)

---

## 🏛️ Project Overview

**Sri Vinayaga Textiles** is a full-stack business website developed to establish a professional digital presence for a traditional textile business.

The platform allows visitors to explore textile collections, understand the brand, and connect with the business through a dedicated enquiry system.

The design follows a premium Indian textile-inspired visual language, combining traditional aesthetics with a minimal and modern interface.

### 🎨 Design Philosophy

| Element | Design Direction |
|---|---|
| Primary Background | Warm Ivory & Cream |
| Primary Accent | Burgundy & Maroon |
| Secondary Accent | Antique Gold |
| Typography | Elegant and Readable |
| Interface | Minimal, Premium & Responsive |
| Animations | Smooth and Subtle |

---

## 🚀 Key Features

<table>
<tr>
<td width="50%">

### 🖥️ Responsive Interface
- Desktop-first design
- Mobile-friendly layouts
- Responsive navigation
- Consistent visual hierarchy

</td>
<td width="50%">

### 🛍️ Collection Experience
- Textile collection showcase
- Product-focused presentation
- Brand storytelling
- Visual browsing experience

</td>
</tr>

<tr>
<td width="50%">

### 🔐 Authentication
- Supabase Authentication
- Email OTP verification
- Secure authentication flow

</td>
<td width="50%">

### 📩 Contact Enquiry System
- Customer enquiry form
- PostgreSQL data storage
- Automated email notifications
- Serverless processing

</td>
</tr>

<tr>
<td width="50%">

### ⚡ Interactive Experience
- GSAP animations
- Framer Motion transitions
- Interactive UI elements

</td>
<td width="50%">

### ☁️ Cloud Backend
- Supabase integration
- PostgreSQL database
- Edge Functions
- Resend email integration

</td>
</tr>
</table>

---

## 🌐 Website Sections

| Page | Description |
|---|---|
| 🏠 Home | Brand introduction and website overview |
| 🧵 Explore Collection | Textile collection showcase |
| 🏛️ About | Business information and brand story |
| 📞 Contact | Contact details and customer enquiry form |

---

## 🛠️ Technology Stack

### Frontend Development

<div align="left">

<a href="https://react.dev/">
<img src="https://skillicons.dev/icons?i=react" height="48" alt="React"/>
</a>
<a href="https://vite.dev/">
<img src="https://skillicons.dev/icons?i=vite" height="48" alt="Vite"/>
</a>
<a href="https://tailwindcss.com/">
<img src="https://skillicons.dev/icons?i=tailwind" height="48" alt="Tailwind CSS"/>
</a>

</div>

- React.js
- Vite
- Tailwind CSS
- GSAP
- Framer Motion
- Lucide React

### Backend & Database

<div align="left">

<a href="https://supabase.com/">
<img src="https://skillicons.dev/icons?i=supabase" height="48" alt="Supabase"/>
</a>
<a href="https://www.postgresql.org/">
<img src="https://skillicons.dev/icons?i=postgres" height="48" alt="PostgreSQL"/>
</a>

</div>

- Supabase
- PostgreSQL
- Supabase Authentication
- Supabase Edge Functions

### Email Integration

<a href="https://resend.com/">
<img src="https://img.shields.io/badge/Resend_Email_API-000000?style=for-the-badge&logo=resend&logoColor=white" alt="Resend"/>
</a>

- Resend API
- Automated enquiry notifications

### Development & Deployment

<a href="https://git-scm.com/">
<img src="https://skillicons.dev/icons?i=git" height="45" alt="Git"/>
</a>
<a href="https://github.com/">
<img src="https://skillicons.dev/icons?i=github" height="45" alt="GitHub"/>
</a>
<a href="https://vercel.com/">
<img src="https://skillicons.dev/icons?i=vercel" height="45" alt="Vercel"/>
</a>

- Git & GitHub
- Supabase CLI
- Vercel

---

## 🏗️ System Architecture

The application uses a React frontend connected to Supabase services for authentication, database operations, and serverless backend processing.

```mermaid
flowchart TD
    A[Customer / Visitor] --> B[React + Vite Frontend]

    B --> C[Website Pages]
    B --> D[Authentication]
    B --> E[Contact Enquiry Form]

    D --> F[Supabase Authentication]
    F --> G[Email OTP Verification]

    E --> H[Supabase Edge Function]
    H --> I[(PostgreSQL Database)]
    H --> J[Resend Email API]

    J --> K[Business Owner Notification]

    style A fill:#F5E9D8,stroke:#9B773F,color:#333
    style B fill:#F1E8E2,stroke:#800020,color:#333
    style H fill:#E7E0D5,stroke:#9B773F,color:#333
    style I fill:#E4EAF2,stroke:#316192,color:#333
    style J fill:#EAEAEA,stroke:#444,color:#333
```

---

## 📩 Contact Enquiry Workflow

The contact form is connected to a serverless backend workflow.

### How It Works

1. Customer fills in the contact enquiry form.
2. React frontend invokes the `send-contact-enquiry` Edge Function.
3. Supabase Edge Function validates and processes the submitted information.
4. Enquiry information is stored in PostgreSQL.
5. Resend API sends an email notification to the business owner.

### Contact Form Fields

- Name
- Phone Number
- Email Address
- Enquiry Type
- Message

### Backend Components

| Component | Responsibility |
|---|---|
| React Frontend | Collects customer information |
| Supabase Edge Function | Processes enquiry submissions |
| PostgreSQL | Stores enquiry records |
| Resend API | Sends email notifications |

---

## 🔐 Authentication System

The platform uses Supabase Authentication with email OTP verification.

**Authentication Flow:**

```text
User Registration
       |
       v
Email Verification Request
       |
       v
OTP Sent to Registered Email
       |
       v
User Verifies OTP
       |
       v
Authentication Completed
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd sri-vinayaga-textiles
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env` file in the project root and add the required frontend configuration.

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

### 5. Start Development Server

```bash
npm run dev
```

Open the local URL provided by Vite.

---

## 🔑 Environment Configuration

The Supabase Edge Function uses the following private secrets:

```env
RESEND_API_KEY=your_resend_api_key
OWNER_EMAIL=your_business_email
RESEND_FROM_EMAIL=your_verified_sender_email
```

| Variable | Description |
|---|---|
| `RESEND_API_KEY` | Resend API authentication |
| `OWNER_EMAIL` | Business owner's notification email |
| `RESEND_FROM_EMAIL` | Verified sender email address |

> ⚠️ Never expose private API keys in frontend code or public repositories. Configure private secrets through Supabase.

---

## ☁️ Deployment

### Frontend Deployment

The React application can be deployed using **Vercel**.

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the frontend environment variables.
4. Deploy the application.

### Backend Deployment

Deploy the Supabase Edge Function using the Supabase CLI:

```bash
supabase functions deploy send-contact-enquiry --no-verify-jwt
```

Configure the required Edge Function secrets in the Supabase project.

> **Security note:** Publicly invokable Edge Functions should perform server-side validation and use appropriate spam protection and rate limiting.

---

## 🔮 Future Improvements

- [ ] Administrator enquiry management dashboard
- [ ] Customer enquiry status tracking
- [ ] Advanced collection filtering
- [ ] Detailed textile product pages
- [ ] Product image galleries
- [ ] Website analytics integration
- [ ] Enhanced enquiry management and reporting

---

## 📌 Project Information

<div align="center">

**SRI VINAYAGA TEXTILES**

*Tradition Meets Modern Digital Experience.*

Built with React, Supabase, PostgreSQL and modern web technologies.

</div>
