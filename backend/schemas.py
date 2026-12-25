
from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional


class EventCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: str
    event_date: datetime
    price: float
    capacity: int
    city: str
    venue_name: str


class EventResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    category: str
    event_date: datetime
    price: float
    capacity: int
    available_tickets: int
    venue_id: Optional[int]

    model_config = ConfigDict(from_attributes=True)


class BookingCreate(BaseModel):
    user_id: int
    ticket_type_id: int
    quantity: int


class BookingResponse(BaseModel):
    booking_reference: str
    status: str

    model_config = ConfigDict(from_attributes=True)
class UserCreate(BaseModel):
    name: str
    email: str
    password: str