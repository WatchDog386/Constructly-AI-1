#!/usr/bin/env python3
"""
Development server launcher - single worker with auto-reload.

Use this for development. For production, use start_multithreaded.py
"""

import os
import sys

if __name__ == "__main__":
    print("Starting FastAPI in DEVELOPMENT mode")
    print("Auto-reload enabled")
    print(" For production with multithreading, use: python start_multithreaded.py")
    print("")
    
    import uvicorn
    
    # Get host and port from environment or use defaults
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", "8000"))
    
    # Start uvicorn with single worker and reload for development
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=True,  # Enable auto-reload for development
        log_level="info",
        access_log=True,
        timeout_keep_alive=75,
    )
