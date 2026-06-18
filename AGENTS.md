# Project

Sonorus AI

An AI-powered Chrome extension that transforms any webpage into interactive study material. Users can highlight text on any website and receive age-appropriate explanations, vocabulary definitions, quizzes, and notes.

---

# Goal

Build a polished Chrome extension that demonstrates strong product thinking and can be used by real students.

Prioritize:

* Simplicity
* Clean UX
* Reliability
* Fast iteration
* Production-quality code
* NO EMOJIS

---

# Tech Stack

* Chrome Extension Manifest V3
* TypeScript
* React
* Vite
* Tailwind CSS
* OpenAI API
* Chrome Storage API

---

# Core Features (MVP)

## 1. Explain Selection

When a user highlights text and clicks "Sonorus":

* Explain the content in simple language suitable for a 14-year-old student.
* Preserve factual accuracy.
* Use examples and analogies.

## 2. Vocabulary Helper

Identify difficult words and provide:

* Simple definitions
* Example sentences

## 4. Save Notes

Allow users to save generated explanations locally using Chrome Storage.

---

# User Experience Principles

* One-click workflow.
* Responses should appear within seconds.
* Keep interfaces uncluttered.
* Mobile-like simplicity.
* Avoid overwhelming users with options.

---

# Code Standards

* Use TypeScript strict mode.
* Create small reusable components.
* Avoid duplicated logic.
* Prefer readable code over clever code.
* Add comments only when necessary.
* Handle loading and error states gracefully.

---

# Folder Structure

src/
components/
pages/
hooks/
services/
utils/
types/
content/
background/
popup/

---

# AI Guidelines

For all AI-generated educational content:

* Explain at an age-appropriate level.
* Never fabricate facts.
* State uncertainty when applicable.
* Keep explanations concise.
* Focus on helping students understand concepts.

---

# Development Order

1. Set up extension scaffold.
2. Implement text selection capture.
3. Build popup UI.
4. Integrate OpenAI explanations.
5. Add vocabulary generation.
6. Add quiz generation.
7. Implement note saving.
8. Polish UX and error handling.
9. Test on real websites.
10. Prepare for Chrome Web Store submission.

---

# Definition of Done

A student can:

* Highlight text on any webpage.
* Instantly receive a clear explanation.
* Learn difficult vocabulary.
* Save notes for later review.

The extension should be stable, intuitive, and impressive enough to showcase in internship applications.
