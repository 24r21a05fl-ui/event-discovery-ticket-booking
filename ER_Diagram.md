

\# Database Entity Relationship Diagram



\## Entities



\### 1. Users

\- id (Primary Key)

\- name

\- email

\- password



\### 2. Venues

\- id (Primary Key)

\- name

\- city

\- address



\### 3. Events

\- id (Primary Key)

\- title

\- description

\- category

\- event\_date

\- price

\- capacity

\- available\_tickets

\- venue\_id (Foreign Key)



\### 4. Ticket Types

\- id (Primary Key)

\- name

\- price

\- capacity

\- available\_quantity

\- event\_id (Foreign Key)



\### 5. Bookings

\- id (Primary Key)

\- booking\_reference

\- user\_id (Foreign Key)

\- booking\_date

\- status



\### 6. Booking Items

\- id (Primary Key)

\- booking\_id (Foreign Key)

\- ticket\_type\_id (Foreign Key)

\- quantity

\- unit\_price



\## Relationships



\- One venue can host many events.

\- One event can have many ticket types.

\- One user can make many bookings.

\- One booking can contain many booking items.

\- One ticket type can appear in many booking items.



\## ER Diagram



```mermaid

erDiagram

&#x20;   USERS ||--o{ BOOKINGS : makes

&#x20;   VENUES ||--o{ EVENTS : hosts

&#x20;   EVENTS ||--o{ TICKET\_TYPES : offers

&#x20;   BOOKINGS ||--|{ BOOKING\_ITEMS : contains

&#x20;   TICKET\_TYPES ||--o{ BOOKING\_ITEMS : included\_in



&#x20;   USERS {

&#x20;       int id PK

&#x20;       string name

&#x20;       string email

&#x20;       string password

&#x20;   }



&#x20;   VENUES {

&#x20;       int id PK

&#x20;       string name

&#x20;       string city

&#x20;       string address

&#x20;   }



&#x20;   EVENTS {

&#x20;       int id PK

&#x20;       string title

&#x20;       string category

&#x20;       datetime event\_date

&#x20;       int venue\_id FK

&#x20;   }



&#x20;   TICKET\_TYPES {

&#x20;       int id PK

&#x20;       string name

&#x20;       float price

&#x20;       int event\_id FK

&#x20;   }



&#x20;   BOOKINGS {

&#x20;       int id PK

&#x20;       string booking\_reference

&#x20;       int user\_id FK

&#x20;       string status

&#x20;   }



&#x20;   BOOKING\_ITEMS {

&#x20;       int id PK

&#x20;       int booking\_id FK

&#x20;       int ticket\_type\_id FK

&#x20;       int quantity

&#x20;       float unit\_price

&#x20;   }

```



