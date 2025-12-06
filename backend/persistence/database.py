"""
Database Connection Module - Persistence Layer
Handles MongoDB connection and provides access to db_student database
"""

from pymongo import MongoClient
from config import Config

# MongoDB client instance
_client = None
_db = None


def get_database():
    """Get the db_student database instance"""
    global _client, _db
    
    if _db is None:
        _client = MongoClient(Config.MONGODB_URI)
        _db = _client[Config.DATABASE_NAME]
        print(f"[Persistence Layer] Connected to MongoDB database: {Config.DATABASE_NAME}")
    
    return _db


def get_collection(collection_name):
    """Get a specific collection from the database"""
    db = get_database()
    return db[collection_name]


def close_connection():
    """Close the MongoDB connection"""
    global _client, _db
    
    if _client:
        _client.close()
        _client = None
        _db = None
        print("[Persistence Layer] MongoDB connection closed")
