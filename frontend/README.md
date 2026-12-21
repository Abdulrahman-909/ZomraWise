
# ZomraWise

Intelligent Teacher Allocation and School Timetabling System

![Status](https://img.shields.io/badge/status-active_development-orange)
![Python](https://img.shields.io/badge/Python-3.12-blue)
![Django](https://img.shields.io/badge/Django-5.2-green)
![React](https://img.shields.io/badge/React-TypeScript-blue)
![Database](https://img.shields.io/badge/Database-PostgreSQL-blue)

## Overview

ZomraWise is an offline-first school management and scheduling
system designed to address real-world administrative challenges
faced by local schools in Afghanistan.

The project aims to simplify teacher workload allocation,
subject assignment, and school timetable generation through
intelligent optimization and automation.

## Problem Statement

Many schools in Afghanistan rely on manual methods to distribute
teaching responsibilities and prepare weekly timetables.

This process can be time-consuming and may result in:

- Unbalanced teacher workloads
- Scheduling conflicts
- Incomplete curriculum coverage
- Inefficient subject allocation
- Repetitive administrative work
- Difficulty managing multiple classes and sections

ZomraWise aims to solve these challenges through a centralized
and intelligent scheduling system.

## Planned Features

- School and academic year management
- Teacher management
- Class and section management
- Subject and curriculum management
- Configurable weekly teaching workloads
- Intelligent teacher allocation
- Automated Zomra generation
- Conflict-free timetable generation
- Manual scheduling adjustments
- Scheduling conflict detection
- Excel and PDF reports
- Role-based access control
- Dari language and RTL interface
- Offline and local network operation

## Technology Stack

### Backend

- Python 3.12
- Django 5.2 LTS
- Django REST Framework
- PostgreSQL
- Google OR-Tools CP-SAT
- Pytest

### Frontend

- React
- TypeScript
- Vite
- React Router
- Axios
- TanStack Query
- Lucide React
- Vitest
- React Testing Library
- Oxlint

## Project Structure

    ZomraWise/
    ├── backend/
    │   ├── apps/
    │   ├── config/
    │   ├── tests/
    │   ├── manage.py
    │   └── requirements.txt
    ├── frontend/
    │   ├── src/
    │   ├── package.json
    │   └── vite.config.ts
    ├── docs/
    ├── scripts/
    ├── README.md
    └── CHANGELOG.md

## Development Roadmap

| Module | Description | Status |
|--------|-------------|--------|
| M00 | Project Scaffold | In Progress |
| M01 | School Configuration | Planned |
| M02 | Teacher Management | Planned |
| M03 | Class and Section Management | Planned |
| M04 | Curriculum Management | Planned |
| M05 | Teacher Workload Allocation | Planned |
| M06 | Intelligent Zomra Generation | Planned |
| M07 | Automated Timetable Engine | Planned |
| M08 | Manual Adjustments | Planned |
| M09 | Reports and Printing | Planned |
| M10 | Deployment and Distribution | Planned |

## Local Development

### Prerequisites

- Python 3.12
- Node.js and npm
- PostgreSQL
- Git

### Backend Setup

Create a PostgreSQL database and database user.

    cd backend
    py -3.12 -m venv .venv
    .\.venv\Scripts\Activate.ps1
    pip install -r requirements.txt

Copy `.env.example` to `.env` and configure your database
credentials and Django secret key.

    python manage.py migrate
    python manage.py createsuperuser
    python manage.py runserver 8001

### Frontend Setup

    cd frontend
    npm install
    npm run dev -- --port 5174 --strictPort

### Running Tests

Backend:

    cd backend
    python -m pytest -v

Frontend:

    cd frontend
    npm test
    npm run lint
    npm run build

## Current Development Status

ZomraWise is currently under active development.

The initial foundation includes:

- Django backend
- PostgreSQL integration
- Custom user model
- Environment-based configuration
- OR-Tools optimization engine
- React and TypeScript frontend
- Dari and RTL application layout
- Dashboard and navigation
- 12 passing backend tests
- 8 passing frontend tests

## Project Vision

To empower schools in Afghanistan with reliable, accessible,
and intelligent software that reduces administrative workloads
and improves educational resource management.

## Author

Abdulrahman Rahimi

Full-Stack Developer

GitHub: https://github.com/Abdulrahman-909

## License

All rights reserved.

The source code is publicly available for viewing.
No additional license is granted at this time.
