
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from datetime import datetime
import uuid

from database import engine, Base, get_db
import models
import schemas


Base.metadata.create_all(bind=engine)


app = FastAPI(
    title="Event Discovery and Ticket Booking",
    version="1.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Home
@app.get("/")
def home():
    return {
        "message": "Event Ticket Booking API is running",
        "status": "success"
    }


# Health check
@app.get("/health")
def health():
    return {"status": "healthy"}


# Get all events with optional category and city filters
@app.get("/events")
def get_events(
    category: str = None,
    city: str = None,
    db: Session = Depends(get_db)
):
    query = db.query(models.Event)

    if category:
        query = query.filter(
            models.Event.category.ilike(f"%{category.strip()}%")
        )

    if city:
        query = query.join(
            models.Venue,
            models.Event.venue_id == models.Venue.id
        ).filter(
            models.Venue.city.ilike(f"%{city.strip()}%")
        )

    return query.all()


# Get one event by ID
@app.get("/events/{event_id}")
def get_event(
    event_id: int,
    db: Session = Depends(get_db)
):
    event = db.query(models.Event).filter(
        models.Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    return event


# Create a new event
@app.post("/events")
def create_event(
    event: schemas.EventCreate,
    db: Session = Depends(get_db)
):
    if event.event_date < datetime.now():
        raise HTTPException(
            status_code=400,
            detail="Cannot create an event in the past"
        )

    if event.price < 0 or event.capacity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid price or ticket capacity"
        )

    try:
        venue = models.Venue(
            name=event.venue_name,
            city=event.city
        )

        db.add(venue)
        db.flush()

        new_event = models.Event(
            title=event.title,
            description=event.description,
            category=event.category,
            event_date=event.event_date,
            price=event.price,
            capacity=event.capacity,
            available_tickets=event.capacity,
            venue_id=venue.id,
            status="active"
        )

        db.add(new_event)
        db.flush()

        ticket_type = models.TicketType(
            name="General Admission",
            price=event.price,
            capacity=event.capacity,
            available_quantity=event.capacity,
            event_id=new_event.id
        )

        db.add(ticket_type)
        db.commit()
        db.refresh(new_event)

        return new_event

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Event creation failed. Please try again."
        )


# Database status
@app.get("/database-status")
def database_status():
    return {
        "message": "Database connected successfully",
        "tables": list(Base.metadata.tables.keys())
    }


# Create a booking
@app.post("/bookings")
def create_booking(
    booking: schemas.BookingCreate,
    db: Session = Depends(get_db)
):
    if booking.quantity <= 0:
        raise HTTPException(
            status_code=400,
            detail="Quantity must be greater than zero"
        )

    ticket = db.query(models.TicketType).filter(
        models.TicketType.id == booking.ticket_type_id
    ).first()

    if not ticket:
        raise HTTPException(
            status_code=404,
            detail="Ticket type not found"
        )

    user = db.query(models.User).filter(
        models.User.id == booking.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    event = db.query(models.Event).filter(
        models.Event.id == ticket.event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    if (event.status or "active").lower() != "active":
        raise HTTPException(
            status_code=400,
            detail="This event is cancelled or inactive"
        )

    if event.event_date <= datetime.now():
        raise HTTPException(
            status_code=400,
            detail="Cannot book tickets for past events"
        )

    try:
        # Atomically reduce available tickets to prevent overselling
        updated = db.query(models.TicketType).filter(
            models.TicketType.id == booking.ticket_type_id,
            models.TicketType.available_quantity >= booking.quantity
        ).update(
            {
                models.TicketType.available_quantity:
                models.TicketType.available_quantity - booking.quantity
            },
            synchronize_session=False
        )

        if updated == 0:
            raise HTTPException(
                status_code=400,
                detail="Not enough tickets available"
            )

        db.refresh(ticket)

        # Update event availability
        event.available_tickets = ticket.available_quantity

        # Create booking
        new_booking = models.Booking(
            booking_reference="EVT-" + uuid.uuid4().hex[:8].upper(),
            user_id=booking.user_id,
            status="confirmed"
        )

        db.add(new_booking)
        db.flush()

        # Create booking item
        booking_item = models.BookingItem(
            booking_id=new_booking.id,
            ticket_type_id=booking.ticket_type_id,
            quantity=booking.quantity,
            unit_price=ticket.price
        )

        db.add(booking_item)
        db.commit()
        db.refresh(new_booking)

        return {
            "message": "Booking successful",
            "booking_reference": new_booking.booking_reference,
            "quantity": booking.quantity,
            "total_price": ticket.price * booking.quantity
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Booking failed. Please try again."
        )


# Register a user
@app.post("/users")
def create_user(
    user: schemas.UserCreate,
    db: Session = Depends(get_db)
):
    existing_user = db.query(models.User).filter(
        models.User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = models.User(
        name=user.name,
        email=user.email,
        password=user.password
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User registered successfully",
        "user_id": new_user.id,
        "name": new_user.name
    }


# Get ticket types
@app.get("/ticket-types")
def get_ticket_types(
    db: Session = Depends(get_db)
):
    return db.query(models.TicketType).all()


# Get a user's booking history
@app.get("/users/{user_id}/bookings")
def get_user_bookings(
    user_id: int,
    db: Session = Depends(get_db)
):
    user = db.query(models.User).filter(
        models.User.id == user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    bookings = db.query(models.Booking).filter(
        models.Booking.user_id == user_id
    ).all()

    return bookings


# Get bookings for an event
@app.get("/events/{event_id}/bookings")
def get_event_bookings(
    event_id: int,
    db: Session = Depends(get_db)
):
    event = db.query(models.Event).filter(
        models.Event.id == event_id
    ).first()

    if not event:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    ticket_types = db.query(models.TicketType).filter(
        models.TicketType.event_id == event_id
    ).all()

    ticket_type_ids = [
        ticket.id for ticket in ticket_types
    ]

    bookings = db.query(models.BookingItem).filter(
        models.BookingItem.ticket_type_id.in_(ticket_type_ids)
    ).all()

    return [
        {
            "booking_reference": item.booking.booking_reference,
            "user_id": item.booking.user_id,
            "ticket_type": item.ticket_type_id,
            "quantity": item.quantity,
            "unit_price": item.unit_price,
            "status": item.booking.status
        }
        for item in bookings
    ]
