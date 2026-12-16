# FestiSync — Project Overview

## What FestiSync Is
FestiSync is a festival and event coordination web application built with Next.js, TypeScript, and an AWS-ready Node.js backend. It helps users capture invitations, track event schedules, coordinate gifts and preparation checklists, plan attendance routes, and manage reminders.

## Problem It Solves
During busy festival seasons and multi-event weekends, invitations arrive across chat messages, images, and voice notes. Users struggle to keep track of overlapping schedules, gift ideas, preparation tasks, and travel times between venues.

## Target Users
- Individuals and families managing multiple festival, wedding, or community invitations.
- Event attendees coordinating gifts, attire/preparation checklists, and travel routes.

## Core Product Features
- **Public Cinematic Landing Page**: Winter-night alpine theme with 2D snowfall (`Snowfall2D`), interactive 2D invitation reveal (`InvitationReveal2D`), and rotating snowflake loader (`SnowflakeLoader`).
- **Dashboard**: Upcoming events overview, quick actions, preparation progress, and theme switching (Light / Winter Night).
- **Invitation Intake & Extraction Review**: Upload or paste invitation text/images/voice notes for structured field extraction and user review.
- **Events & Calendar**: Create, view, edit, and filter events with calendar visualization.
- **Gift Assistant**: Event-specific gift suggestions and tracking.
- **Preparation & Checklists**: Task checklists and readiness tracking per event.
- **Attendance Planner & Navigation**: Multi-event route optimization and travel-time planning.
- **Notifications & Reminders**: Scheduled reminder management and browser push subscription support.

## Actual Product Workflow
1. User lands on `/` (public landing page) and signs in (`/login` or `/register`).
2. User creates an event (`/events/new`) by uploading/pasting an invitation or entering details manually.
3. Backend extracts structured event fields (local simulation or AWS Bedrock adapter) for user review.
4. User manages preparation checklists, gifts (`/gifts`, `/assistant/[eventId]`), and attendance routes (`/planner`, `/navigation/[eventId]`).
5. Reminders are scheduled and surfaced in `/notifications`.

## Technology Stack
- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide icons, custom 2D SVG/PNG visual system.
- **Backend**: Node.js, TypeScript, custom HTTP router (`backend/src/router.ts`), local HTTP server (`server.ts`), AWS Lambda entrypoint (`lambda.ts`).
- **Shared**: `@festisync/shared` workspace with Zod schemas (`schemas.ts`) and TypeScript types (`types.ts`).
- **Infrastructure**: AWS SAM template (`infrastructure/template.yaml`) targeting API Gateway, Lambda, DynamoDB, S3, Cognito, Bedrock, Transcribe, Location Service, EventBridge Scheduler, and CloudWatch.
- **Testing**: Vitest (unit tests in `tests/unit/`), Playwright (`playwright.config.ts` configured for E2E).

## Overall Project Status
- **Frontend**: Substantially complete (desktop and dedicated mobile layouts, approved 2D visual system, all primary routes implemented).
- **Backend**: Local development server and JSON data store (`backend/.local-data/`) are operational; AWS service adapters (`aiAdapter`, `authAdapter`, `locationAdapter`, `schedulerAdapter`, `storageAdapter`, `dynamoDataStore`) are implemented in code but not yet live-verified against AWS.
