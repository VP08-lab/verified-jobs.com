# Verified Jobs Canada (verified-jobs.com)

Canada's premium, trusted job board and pre-employment verification platform where employers and candidates verify business licenses, credentials, and police record checks.

## Features

- **Job Search & Filtering**: Browse verified employment opportunities across Ontario and major Canadian provinces.
- **Police Check & Vetting Portal**: Submit criminal record verification documents securely.
- **Employer Verification Hub**: Post listings and review verified job seeker credentials.
- **Admin & Management Tools**: PIN-protected administration for content and verification controls.

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- `npm` package manager

### Installation

```bash
# Clone the repository
git clone https://github.com/VP08-lab/verified-jobs.com.git

# Navigate into the project folder
cd verified-jobs.com

# Install dependencies
npm install
```

### Development

Run the local development server:

```bash
npm run dev
```

Open your browser at `http://localhost:3000`.

### Production Build

To compile the application for production deployment:

```bash
npm run build
```

The output files will be in the `dist/` directory.

### GitHub Pages Deployment

This repository includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that automatically builds and deploys the app to GitHub Pages upon pushing to the `main` branch.
