#!/bin/bash

# LinguoDoc Project Structure Setup Script
# Usage: bash setup_linguodoc.sh

echo "🚀 Setting up LinguoDoc project structure..."

# ------------------------------
# Backend Structure
# ------------------------------
mkdir -p backend/src/{config,middleware,routes,services,utils}

# Create backend files
touch backend/src/config/{supabase.js,clerk.js,google-ai.js}
touch backend/src/middleware/{auth.js,validation.js,errorHandler.js}
touch backend/src/routes/{auth.js,upload.js,translate.js,history.js}
touch backend/src/services/{extractionService.js,translationService.js,geminiService.js,documentService.js}
touch backend/src/utils/{fileValidator.js,logger.js}
touch backend/src/server.js
touch backend/package.json
touch backend/.env.example

# ------------------------------
# Frontend Structure
# ------------------------------
mkdir -p frontend/{public,src/{components/{auth,dashboard,translator,history,common},pages,services,utils}}

# Create frontend component files
touch frontend/src/components/auth/{LoginForm.jsx,RegisterForm.jsx}
touch frontend/src/components/dashboard/{DashboardLayout.jsx,UploadCard.jsx,StatsCard.jsx}
touch frontend/src/components/translator/{DocumentViewer.jsx,TranslationPanel.jsx,LanguageSelector.jsx}
touch frontend/src/components/history/{HistoryTable.jsx,HistoryItem.jsx}
touch frontend/src/components/common/{Button.jsx,Navbar.jsx,Loading.jsx}

# Create frontend pages
touch frontend/src/pages/{Home.jsx,Dashboard.jsx,Upload.jsx,Translate.jsx,History.jsx}

# Services, utils, and root files
touch frontend/src/services/api.js
touch frontend/src/utils/constants.js
touch frontend/src/{App.jsx,index.js}

# Frontend config files
touch frontend/{tailwind.config.js,package.json,.env.example}

echo "✅ LinguoDoc structure created successfully!"
