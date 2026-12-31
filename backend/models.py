
from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(150), unique=True, nullable=False)
    password = Column(String(255), nullable=False)

    bookings = relationship("Booking", back_populates="user")


class Venue(Base):
    __tablename__ = "venues"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    city = Column(String(100), nullable=False)
    address = Column(String(255))


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(150), nullable=False)
    description = Column(String(500))
    category = Column(String(100))
    event_date = Column(DateTime, nullable=False)
    price = Column(Float, nullable=False)
    capacity = Column(Integer, nullable=False)
    available_tickets = Column(Integer, nullable=False)
    status = Column(String(30), default="active", nullable=False)
    venue_id = Column(Integer, ForeignKey("venues.id"))

    venue = relationship("Venue")


class TicketType(Base):
    __tablename__ = "ticket_types"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    price = Column(Float, nullable=False)
    capacity = Column(Integer, nullable=False)
    available_quantity = Column(Integer, nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"))


class Booking(Base):
    __tablename__ = "bookings"

    id = Column(Integer, primary_key=True, index=True)
    booking_reference = Column(String(50), unique=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"))
    booking_date = Column(DateTime, default=datetime.utcnow)
    status = Column(String(30), default="confirmed")

    user = relationship("User", back_populates="bookings")
    items = relationship("BookingItem", back_populates="booking")


class BookingItem(Base):
    __tablename__ = "booking_items"

    id = Column(Integer, primary_key=True, index=True)
    booking_id = Column(Integer, ForeignKey("bookings.id"))
    ticket_type_id = Column(Integer, ForeignKey("ticket_types.id"))
    quantity = Column(Integer, nullable=False)
    unit_price = Column(Float, nullable=False)

    booking = relationship("Booking", back_populates="items")
