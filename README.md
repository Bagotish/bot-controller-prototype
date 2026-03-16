# Bot Controller (Workforce Automation)

An automated cooking management system prototype designed to handle high-volume restaurant orders with intelligent bot dispatching and priority queue logic. This project was developed as a technical assessment for the Full Stack Developer position.

## Features

### 1. Intelligent Priority Queue

- **VIP Advantage**: VIP orders are automatically prioritized and moved to the front of the queue, placed specifically after the last VIP but before the first Normal order.
- **Order Stability**: Normal orders maintain their relative sequence (FIFO) behind any priority requests.

### 2. Scalable Worker Bots

- **Auto-Scaling**: Dynamically add or remove "cooking bots" in real-time.
- **Task Synchronization**: A centralized controller (Observer Pattern) monitors idle bots and dispatches them to the next available order.

### 3. Graceful Task Recovery

- **Failure Handling**: If a bot is removed while actively processing an order, the system automatically cancels the timer, resets the bot, and returns the order to the `PENDING` queue to ensure no order is lost.

### 4. Interactive Dashboard

- **Real-time Progress**: Visual "Processing" states with animated progress bars (10s cycle).
- **CRUD Operations**: Ability to cancel any pending or completed order via a Material UI (MUI) interface.
- **Responsive Tables**: Scrollable data views for Pending, Station, and Completed states.

## Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI & Icons**: [Tailwind CSS](https://tailwindcss.com/) & [Material UI (MUI)](https://mui.com/)
- **State Management**: React Hooks (useState, useEffect, useRef)

## Technical Implementation Details

- **Priority Logic**: Instead of simple sorting, I utilized an optimized `splice` approach to maintain $O(n)$ complexity for insertions, ensuring the system remains performant even with large queues.
- **Resource Management**: Implemented `clearTimeout` to prevent memory leaks and "ghost cooking" when bots are decommissioned.
- **UX/UI Design**: Focused on a compact, centered control panel.

## Getting Started

## How to Run

1. Clone the repository
2. Install dependencies: `npm install`
3. Run development server: `npm run dev`
4. Open [http://localhost:3000](http://localhost:3000)
