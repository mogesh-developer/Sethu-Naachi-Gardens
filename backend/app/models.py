from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class SearchResult(BaseModel):
    id: int
    name: str
    price: float
    image_url: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    source: str
    categoryLink: str

class SearchResponse(BaseModel):
    allResults: List[SearchResult]
    totalResults: int
    breakdown: Dict[str, int]

class ChatMessage(BaseModel):
    message: str

class ChatResponse(BaseModel):
    reply: str
