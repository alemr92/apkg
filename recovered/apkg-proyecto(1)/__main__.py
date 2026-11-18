"""APKG Server entry point for python -m apkg.server"""
import argparse
from .app import start_server

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="APKG Studio API Server")
    parser.add_argument("--host", default="127.0.0.1", help="Host to bind to")
    parser.add_argument("--port", type=int, default=4200, help="Port to bind to")
    args = parser.parse_args()
    start_server(host=args.host, port=args.port)
