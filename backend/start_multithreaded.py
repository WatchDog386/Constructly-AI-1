#!/usr/bin/env python3
"""
Optimized FastAPI server launcher with multithreading support.

This script starts the FastAPI backend with:
- Multiple uvicorn workers for true parallel request handling
- ThreadPoolExecutor within each worker for CPU-intensive tasks
- Async I/O for database and API calls
"""

import multiprocessing
import os
import sys

if __name__ == "__main__":
    # Check for development mode (--reload flag)
    dev_mode = "--reload" in sys.argv or os.getenv("DEV_MODE", "false").lower() == "true"
    
    # Get optimal worker count based on CPU cores
    # Formula: (2 x $num_cores) + 1
    cpu_count = multiprocessing.cpu_count()
    
    # In dev mode, use 1 worker; in production, use multiple workers
    workers = 1 if dev_mode else (2 * cpu_count) + 1
    
    print(f"Starting FastAPI with multithreading support")
    print(f"Detected {cpu_count} CPU cores")
    print(f"Starting {workers} uvicorn worker{'s' if workers != 1 else ''}")
    print(f"Each worker has its own ThreadPoolExecutor for concurrent processing")
    if not dev_mode:
        print(f"Total concurrent request capacity: {workers * 5} threads")
    if dev_mode:
        print(f"Development mode: Auto-reload enabled")
    print("")
    
    # Import uvicorn
    import uvicorn
    
    # Get host and port from environment or use defaults
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))
    
    # Start uvicorn with multiple workers (or single worker in dev mode)
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        workers=workers,  # Multiple workers for parallel processing (1 in dev mode)
        log_level="info",
        access_log=True,
        reload=dev_mode,  # Enable reload only in development
        # Enable worker timeout to handle long-running requests
        timeout_keep_alive=75,
        limit_concurrency=1000,  # Max concurrent connections per worker
        backlog=2048,  # Queue size for pending connections
    )
