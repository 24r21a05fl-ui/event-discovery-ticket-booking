
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";

const API_URL = "https://event-discovery-ticket-booking.onrender.com";
const USER_ID = 1;

export default function App() {
  const [events, setEvents] = useState([]);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [organizerBookings, setOrganizerBookings] = useState([]);
  const [selectedEventId, setSelectedEventId] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [category, setCategory] = useState("All");
  const [screen, setScreen] = useState("events");
  const [loading, setLoading] = useState(true);
  const [organizerLoading, setOrganizerLoading] = useState(false);

  const [eventTitle, setEventTitle] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventCategory, setEventCategory] = useState("Technology");
  const [eventDate, setEventDate] = useState("");
  const [eventPrice, setEventPrice] = useState("");
  const [eventCapacity, setEventCapacity] = useState("");
  const [venueName, setVenueName] = useState("");
  const [city, setCity] = useState("");
  const [creatingEvent, setCreatingEvent] = useState(false);

  const categories = ["All", "Music", "Technology", "Food"];

  const showMessage = (title, message) => {
    if (Platform.OS === "web") {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  // Fetch events
const fetchEvents = async () => {
  try {
    setLoading(true);

    const cityQuery = selectedCity.trim()
      ? `?city=${encodeURIComponent(selectedCity.trim())}`
      : "";

    const response = await fetch(`${API_URL}/events${cityQuery}`);

    if (!response.ok) {
      throw new Error("Unable to load events");
    }

    const data = await response.json();
    setEvents(data);
  } catch (error) {
    showMessage("Connection Error", error.message);
  } finally {
    setLoading(false);
  }
};
  // Fetch user bookings
  const fetchBookings = async () => {
    try {
      setBookingLoading(true);

      const response = await fetch(
        `${API_URL}/users/${USER_ID}/bookings`
      );

      if (!response.ok) {
        throw new Error("Unable to load bookings");
      }

      setBookings(await response.json());
    } catch (error) {
      showMessage("Error", error.message);
    } finally {
      setBookingLoading(false);
    }
  };

  // Fetch organizer bookings
  const fetchOrganizerBookings = async (eventId) => {
    if (!eventId) {
      showMessage("Select Event", "Please select an event first.");
      return;
    }

    try {
      setOrganizerLoading(true);
      setOrganizerBookings([]);

      const response = await fetch(
        `${API_URL}/events/${eventId}/bookings`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Unable to load bookings");
      }

      setOrganizerBookings(data);
    } catch (error) {
      showMessage("Error", error.message);
    } finally {
      setOrganizerLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Book a ticket
  
const handleBooking = async (event) => {
  if (bookingLoading) return;

  try {
    setBookingLoading(true);

    const ticketResponse = await fetch(
      `${API_URL}/ticket-types`
    );

    if (!ticketResponse.ok) {
      throw new Error("Could not load ticket types");
    }

    const ticketTypes = await ticketResponse.json();

    const ticket = ticketTypes.find(
      (item) => item.event_id === event.id
    );

    if (!ticket) {
      throw new Error("No tickets available for this event");
    }

    const response = await fetch(`${API_URL}/bookings`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        user_id: USER_ID,
        ticket_type_id: ticket.id,
        quantity: 1,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Booking failed");
    }

    showMessage(
      "Booking Successful!",
      `Reference: ${data.booking_reference}\nTotal: ₹${data.total_price}`
    );

    await fetchEvents();
    await fetchBookings();

  } catch (error) {
    showMessage("Booking Error", error.message);
  } finally {
    setBookingLoading(false);
  }
};


  // Create event
  const createEvent = async () => {
    if (
      !eventTitle.trim() ||
      !eventDate.trim() ||
      !eventPrice ||
      !eventCapacity ||
      !venueName.trim() ||
      !city.trim()
    ) {
      showMessage(
        "Missing Details",
        "Please fill in all required fields."
      );
      return;
    }

    const price = Number(eventPrice);
    const capacity = Number(eventCapacity);
    const parsedDate = new Date(eventDate);

    if (
      !Number.isFinite(price) ||
      price < 0 ||
      !Number.isInteger(capacity) ||
      capacity <= 0 ||
      Number.isNaN(parsedDate.getTime())
    ) {
      showMessage(
        "Invalid Details",
        "Enter a valid date, non-negative price and positive whole-number capacity."
      );
      return;
    }

    try {
      setCreatingEvent(true);

      const response = await fetch(`${API_URL}/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: eventTitle.trim(),
          description: eventDescription.trim(),
          category: eventCategory.trim(),
          event_date: eventDate,
          price: price,
          capacity: capacity,
          city: city.trim(),
          venue_name: venueName.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Event creation failed");
      }

      showMessage(
        "Success!",
        `Event "${data.title}" created successfully.`
      );

      setEventTitle("");
      setEventDescription("");
      setEventCategory("Technology");
      setEventDate("");
      setEventPrice("");
      setEventCapacity("");
      setVenueName("");
      setCity("");

      await fetchEvents();
    } catch (error) {
      showMessage("Error", error.message);
    } finally {
      setCreatingEvent(false);
    }
  };
  const filteredEvents = events.filter((event) => {
  const selectedCategory = category.trim().toLowerCase();
  const eventCategory = (event.category || "")
    .trim()
    .toLowerCase();

  const searchText = search.trim().toLowerCase();

  const matchesCategory =
    selectedCategory === "all" ||
    eventCategory === selectedCategory;

  const matchesSearch =
    (event.title || "").toLowerCase().includes(searchText) ||
    (event.description || "").toLowerCase().includes(searchText) ||
    eventCategory.includes(searchText);

  const eventDate = (event.event_date || "").slice(0, 10);

  const matchesDate =
    selectedDate === "" || eventDate === selectedDate;

  return matchesCategory && matchesSearch && matchesDate;
});

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>Evently</Text>
        <Text style={styles.subtitle}>
          Discover experiences near you
        </Text>
      </View>

      {/* Navigation */}
      <View style={styles.navigation}>
        <TouchableOpacity
          style={[
            styles.navButton,
            screen === "events" && styles.activeNav,
          ]}
          onPress={() => setScreen("events")}
        >
          <Text
            style={[
              styles.navText,
              screen === "events" && styles.activeNavText,
            ]}
          >
            Explore Events
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.navButton,
            screen === "bookings" && styles.activeNav,
          ]}
          onPress={() => {
            setScreen("bookings");
            fetchBookings();
          }}
        >
          <Text
            style={[
              styles.navText,
              screen === "bookings" && styles.activeNavText,
            ]}
          >
            My Bookings
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.navButton,
            screen === "organizer" && styles.activeNav,
          ]}
          onPress={() => {
            setScreen("organizer");
            fetchEvents();
          }}
        >
          <Text
            style={[
              styles.navText,
              screen === "organizer" && styles.activeNavText,
            ]}
          >
            Organizer
          </Text>
        </TouchableOpacity>
      </View>

      {/* Explore Events */}
      {screen === "events" ? (
        <>
          <TextInput
            style={styles.search}
            placeholder="Search events..."
            value={search}
            onChangeText={setSearch}
            autoCorrect={false}
          />

          {/* Category Filters */}
          {/* City Filter */}
<View style={styles.dateFilter}>
  <Text style={styles.dateLabel}>Filter by city:</Text>

  <TextInput
    style={styles.dateInput}
    placeholder="Enter city"
    value={selectedCity}
    onChangeText={setSelectedCity}
  />

  <TouchableOpacity
    onPress={() => fetchEvents()}
  >
    <Text style={styles.clearDate}>Search</Text>
  </TouchableOpacity>
</View>
          {/* Date Filter */}
<View style={styles.dateFilter}>
  <Text style={styles.dateLabel}>Filter by date:</Text>

  <TextInput
    style={styles.dateInput}
    placeholder="YYYY-MM-DD"
    value={selectedDate}
    onChangeText={setSelectedDate}
  />

  {selectedDate !== "" && (
    <TouchableOpacity onPress={() => setSelectedDate("")}>
      <Text style={styles.clearDate}>Clear</Text>
    </TouchableOpacity>
  )}
</View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categories}
            contentContainerStyle={styles.categoryContent}
          >
            {categories.map((item) => (
              <TouchableOpacity
                key={item}
                style={[
                  styles.category,
                  category === item && styles.activeCategory,
                ]}
                onPress={() => setCategory(item)}
              >
                <Text
                  style={[
                    styles.categoryText,
                    category === item && styles.activeCategoryText,
                  ]}
                >
                  {item}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Upcoming Events */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              Upcoming Events
            </Text>

            <TouchableOpacity onPress={fetchEvents}>
              <Text style={styles.refresh}>Refresh</Text>
            </TouchableOpacity>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color="#6C4CE3"
            />
          ) : (
            <ScrollView
              style={styles.eventScroll}
              contentContainerStyle={styles.eventList}
              showsVerticalScrollIndicator={true}
            >
              {filteredEvents.map((event) => (
                <View key={event.id} style={styles.card}>
                  <View style={styles.eventIcon}>
                    <Text style={styles.emoji}>🎉</Text>
                  </View>

                  <Text style={styles.eventCategory}>
                    {event.category}
                  </Text>

                  <Text style={styles.eventTitle}>
                    {event.title}
                  </Text>

                  <Text style={styles.eventDescription}>
                    {event.description}
                  </Text>

                  <Text style={styles.eventInfo}>
                    📅{" "}
                    {new Date(
                      event.event_date
                    ).toLocaleDateString()}
                  </Text>

                  <Text style={styles.eventInfo}>
  🎟️ Total Tickets: {event.capacity}
</Text>

<Text style={styles.eventInfo}>
  🎫 Available Tickets: {event.available_tickets}
</Text>

                  <View style={styles.cardFooter}>
                    <Text style={styles.price}>
                      ₹{event.price}
                    </Text>

                   <TouchableOpacity
  style={[
    styles.bookButton,
    bookingLoading && { opacity: 0.5 },
  ]}
  onPress={() => handleBooking(event)}
  disabled={bookingLoading}
>
  <Text style={styles.bookText}>
    {bookingLoading ? "Booking..." : "Book Now"}
  </Text>
</TouchableOpacity>
                  </View>
                </View>
              ))}

              {filteredEvents.length === 0 && (
                <Text style={styles.empty}>
                  No events found.
                </Text>
              )}
            </ScrollView>
          )}
        </>
      ) : screen === "bookings" ? (
        /* My Bookings */
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              My Bookings
            </Text>

            <TouchableOpacity onPress={fetchBookings}>
              <Text style={styles.refresh}>Refresh</Text>
            </TouchableOpacity>
          </View>

          {bookingLoading ? (
            <ActivityIndicator
              size="large"
              color="#6C4CE3"
            />
          ) : (
            <ScrollView
              style={styles.eventScroll}
              contentContainerStyle={styles.eventList}
            >
              {bookings.map((booking) => (
                <View
                  key={booking.id || booking.booking_reference}
                  style={styles.bookingCard}
                >
                  <Text style={styles.bookingTitle}>
                    🎫 Ticket Booking
                  </Text>

                  <Text style={styles.bookingInfo}>
                    Reference: {booking.booking_reference}
                  </Text>

                  <Text style={styles.bookingInfo}>
                    Status: {booking.status}
                  </Text>

                  <Text style={styles.bookingInfo}>
                    Date:{" "}
                    {new Date(
                      booking.booking_date
                    ).toLocaleString()}
                  </Text>

                  <Text style={styles.confirmed}>
                    ✓ Booking Confirmed
                  </Text>
                </View>
              ))}

              {bookings.length === 0 && (
                <Text style={styles.empty}>
                  You haven't booked any tickets yet.
                </Text>
              )}
            </ScrollView>
          )}
        </>
      ) : (
        /* Organizer */
        <ScrollView
          style={styles.eventScroll}
          contentContainerStyle={styles.organizerContainer}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionTitle}>
            View Event Bookings
          </Text>

          <Text style={styles.organizerDescription}>
            Select an event to view its bookings.
          </Text>

          {events.map((event) => (
            <TouchableOpacity
              key={event.id}
              style={[
                styles.eventSelectButton,
                selectedEventId === String(event.id) &&
                  styles.eventSelectButtonActive,
              ]}
              onPress={() => {
                setSelectedEventId(String(event.id));
                setOrganizerBookings([]);
              }}
            >
              <Text
                style={[
                  styles.eventSelectText,
                  selectedEventId === String(event.id) &&
                    styles.eventSelectTextActive,
                ]}
              >
                {event.title}
              </Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            style={styles.createButton}
            onPress={() =>
              fetchOrganizerBookings(selectedEventId)
            }
            disabled={organizerLoading}
          >
            <Text style={styles.bookText}>
              {organizerLoading
                ? "Loading..."
                : "View Bookings"}
            </Text>
          </TouchableOpacity>

          {organizerLoading ? (
            <ActivityIndicator
              size="large"
              color="#6C4CE3"
            />
          ) : (
            <>
              {organizerBookings.map((booking, index) => (
                <View
                  key={booking.booking_reference || index}
                  style={styles.bookingCard}
                >
                  <Text style={styles.bookingTitle}>
                    🎫 {booking.booking_reference}
                  </Text>

                  <Text style={styles.bookingInfo}>
                    User ID: {booking.user_id}
                  </Text>

                  <Text style={styles.bookingInfo}>
                    Ticket Type: {booking.ticket_type}
                  </Text>

                  <Text style={styles.bookingInfo}>
                    Quantity: {booking.quantity}
                  </Text>

                  <Text style={styles.bookingInfo}>
                    Unit Price: ₹{booking.unit_price}
                  </Text>

                  <Text style={styles.confirmed}>
                    Status: {booking.status}
                  </Text>
                </View>
              ))}

              {selectedEventId !== "" &&
                organizerBookings.length === 0 &&
                !organizerLoading && (
                  <Text style={styles.empty}>
                    No bookings found for this event.
                  </Text>
                )}
            </>
          )}

          <View style={styles.organizerDivider} />

          <Text style={styles.sectionTitle}>
            Create New Event
          </Text>

          <Text style={styles.organizerDescription}>
            Add an event and make it available for ticket booking.
          </Text>

          <Text style={styles.fieldLabel}>
            Event Title *
          </Text>
          <TextInput
            style={styles.formInput}
            placeholder="Enter event title"
            value={eventTitle}
            onChangeText={setEventTitle}
          />

          <Text style={styles.fieldLabel}>
            Description
          </Text>
          <TextInput
            style={[
              styles.formInput,
              styles.descriptionInput,
            ]}
            placeholder="Enter event description"
            value={eventDescription}
            onChangeText={setEventDescription}
            multiline
          />

          <Text style={styles.fieldLabel}>
            Category *
          </Text>
          <TextInput
            style={styles.formInput}
            placeholder="Music, Technology or Food"
            value={eventCategory}
            onChangeText={setEventCategory}
          />

          <Text style={styles.fieldLabel}>
            Event Date and Time *
          </Text>
          <TextInput
            style={styles.formInput}
            placeholder="2027-02-15T18:00:00"
            value={eventDate}
            onChangeText={setEventDate}
          />

          <Text style={styles.fieldLabel}>
            Ticket Price (₹) *
          </Text>
          <TextInput
            style={styles.formInput}
            placeholder="Enter ticket price"
            keyboardType="numeric"
            value={eventPrice}
            onChangeText={setEventPrice}
          />

          <Text style={styles.fieldLabel}>
            Ticket Capacity *
          </Text>
          <TextInput
            style={styles.formInput}
            placeholder="Enter total tickets"
            keyboardType="numeric"
            value={eventCapacity}
            onChangeText={setEventCapacity}
          />

          <Text style={styles.fieldLabel}>
            Venue Name *
          </Text>
          <TextInput
            style={styles.formInput}
            placeholder="Enter venue name"
            value={venueName}
            onChangeText={setVenueName}
          />

          <Text style={styles.fieldLabel}>
            City *
          </Text>
          <TextInput
            style={styles.formInput}
            placeholder="Enter city"
            value={city}
            onChangeText={setCity}
          />

          <TouchableOpacity
            style={[
              styles.createButton,
              creatingEvent && styles.disabledButton,
            ]}
            onPress={createEvent}
            disabled={creatingEvent}
          >
            <Text style={styles.bookText}>
              {creatingEvent
                ? "Creating..."
                : "Create Event"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F7FF",
    paddingTop: 45,
  },

  dateFilter: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 10,
    gap: 10,
  },

  dateLabel: {
    fontSize: 13,
    color: "#555",
  },

  dateInput: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DDD",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
  },

  clearDate: {
    color: "#6C4CE3",
    fontWeight: "bold",
  },

  header: {
    paddingHorizontal: 22,
    marginBottom: 18,
  },

  logo: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#6C4CE3",
  },

  subtitle: {
    color: "#777",
    marginTop: 4,
  },

  navigation: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 18,
    backgroundColor: "#EAE6F8",
    borderRadius: 12,
    padding: 4,
  },

  navButton: {
    flex: 1,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
  },

  activeNav: {
    backgroundColor: "#6C4CE3",
  },

  navText: {
    color: "#555",
    fontWeight: "600",
    fontSize: 12,
  },

  activeNavText: {
    color: "#FFFFFF",
  },

  search: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E6E1F5",
  },

  categories: {
    marginVertical: 18,
    maxHeight: 55,
  },

  categoryContent: {
    paddingHorizontal: 15,
    alignItems: "center",
  },

  category: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#EAE6F8",
    borderRadius: 22,
    marginHorizontal: 5,
  },

  activeCategory: {
    backgroundColor: "#6C4CE3",
  },

  categoryText: {
    color: "#555",
    fontWeight: "600",
  },

  activeCategoryText: {
    color: "#FFFFFF",
  },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 22,
    marginBottom: 12,
  },

  sectionTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#222",
  },

  refresh: {
    color: "#6C4CE3",
    fontWeight: "bold",
  },

  eventScroll: {
    flex: 1,
    minHeight: 0,
  },

  eventList: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 18,
    marginBottom: 18,
    elevation: 3,
  },

  eventIcon: {
    height: 110,
    backgroundColor: "#EEE9FF",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },

  emoji: {
    fontSize: 48,
  },

  eventCategory: {
    color: "#6C4CE3",
    fontWeight: "bold",
    marginBottom: 5,
  },

  eventTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#222",
  },

  eventDescription: {
    color: "#777",
    marginVertical: 8,
  },

  eventInfo: {
    color: "#666",
    marginTop: 7,
  },

  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },

  price: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#222",
  },

  bookButton: {
    backgroundColor: "#6C4CE3",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },

  bookText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },

  bookingCard: {
    backgroundColor: "#FFFFFF",
    padding: 18,
    borderRadius: 15,
    marginBottom: 15,
    elevation: 3,
  },

  bookingTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#6C4CE3",
    marginBottom: 12,
  },

  bookingInfo: {
    color: "#555",
    marginBottom: 9,
  },

  confirmed: {
    color: "green",
    fontWeight: "bold",
    marginTop: 8,
  },

  empty: {
    textAlign: "center",
    marginTop: 40,
    color: "#777",
  },

  eventSelectButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E6E1F5",
    padding: 13,
    borderRadius: 10,
    marginBottom: 8,
  },

  eventSelectButtonActive: {
    backgroundColor: "#6C4CE3",
    borderColor: "#6C4CE3",
  },

  eventSelectText: {
    color: "#444",
    fontWeight: "600",
  },

  eventSelectTextActive: {
    color: "#FFFFFF",
  },

  organizerDivider: {
    height: 1,
    backgroundColor: "#E6E1F5",
    marginVertical: 24,
  },

  organizerContainer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },

  organizerDescription: {
    color: "#777",
    marginTop: 8,
    marginBottom: 20,
  },

  fieldLabel: {
    color: "#333",
    fontWeight: "600",
    marginBottom: 7,
    marginTop: 12,
  },

  formInput: {
    backgroundColor: "#FFFFFF",
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E6E1F5",
    fontSize: 15,
  },

  descriptionInput: {
    minHeight: 85,
    textAlignVertical: "top",
  },

  createButton: {
    backgroundColor: "#6C4CE3",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 24,
  },

  disabledButton: {
    opacity: 0.6,
  },
});
