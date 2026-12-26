

\# Event Discovery and Ticket Booking System



\## Project Overview
## Live Demo

- **Frontend:** https://heartfelt-melomakarona-addfe1.netlify.app
- **Backend API:** https://event-discovery-ticket-booking.onrender.com
- **API Documentation:** https://event-discovery-ticket-booking.onrender.com/docs

## GitHub Repository

https://github.com/24r21a05fl-ui/event-discovery-ticket-booking
Event Discovery and Ticket Booking is a full-stack application that allows users to discover events, search and filter events, and book tickets. Organizers can create events and view booking details.



\## Features

\- Browse upcoming events.

\- Search events by title, description, and category.

\- Filter events by category, date, and city.

\- View event details, venue, ticket price, and availability.

\- Book event tickets.

\- Generate unique booking references.

\- View booking history.

\- Organizers can create events and view bookings.

\- Prevent bookings when sufficient tickets are unavailable.



\## Technology Stack



\### Frontend

\- React Native

\- Expo

\- JavaScript



\### Backend

\- Python

\- FastAPI

\- SQLAlchemy



\### Database

\- SQLite



\### Tools

\- Visual Studio Code

\- Git and GitHub

\- FastAPI Swagger UI



\## Database Design



The application uses SQLite with the following entities:

\- Users

\- Events

\- Venues

\- Ticket Types

\- Bookings

\- Booking Items



\## Booking Process

1\. User selects an event.

2\. User requests tickets.

3\. Backend checks ticket availability.

4\. Available ticket quantity is updated.

5\. Booking and booking items are saved.

6\. A unique booking reference is generated.



The backend uses a conditional database update to prevent booking more tickets than are available. Database changes are rolled back if booking fails.



\## Installation and Setup



\### Prerequisites

\- Python 3.11 or later

\- Node.js

\- npm

\- Git



\### Backend Setup



Open PowerShell:



```powershell

cd backend

python -m venv venv

.\\venv\\Scripts\\Activate.ps1

pip install -r requirements.txt

uvicorn main:app --reload

```



Backend URL: http://127.0.0.1:8000



API Documentation: http://127.0.0.1:8000/docs



\### Frontend Setup



Open another terminal:



```powershell

cd frontend

npm install

npx expo start

```



Follow the Expo instructions to open the application.



\## API Endpoints



| Method | Endpoint | Description |

|---|---|---|

| GET | /events | Browse events |

| GET | /events/{event\_id} | View event details |

| POST | /events | Create an event |

| POST | /bookings | Book tickets |

| GET | /users/{user\_id}/bookings | View booking history |

| GET | /events/{event\_id}/bookings | View event bookings |

| POST | /users | Register a user |



\## Testing



The following features have been tested:

\- Event listing and searching.

\- Category filtering.

\- Date filtering.

\- City filtering.

\- Event creation.

\- Ticket booking.

\- Unique booking reference generation.

\- Booking history.

\- Organizer booking details.

\- Insufficient ticket availability validation.



\## Current Limitations

\- Demo user ID is currently used by the frontend.

\- Full authentication and role-based authorization are not implemented.

\- Payment gateway integration is not implemented.

\- Ticket cancellation is not implemented.

\- SQLite is currently used for local development.



\## Future Enhancements

\- Secure user authentication.

\- Organizer and customer roles.

\- Online payment integration.

\- Ticket cancellation and refund support.

\- Cloud deployment.

\- Improved event management.



\## License

This project is licensed under the MIT License.



\## Author

Developed as a Full Stack Developer Internship Assessment Project.
## Application Screenshots

### Explore Events
![Explore Events](screenshots/explore%20events.png)

### My Bookings
![My Bookings](screenshots/my%20bookings.png)

### Organizer Dashboard
![Organizer Dashboard](screenshots/organizer%201.png)

### Ticket Availability Validation
![Ticket Availability](screenshots/tickets%20unsufficient%201.png)


