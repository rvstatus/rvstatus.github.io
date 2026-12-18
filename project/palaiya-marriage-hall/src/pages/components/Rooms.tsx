import React, { useCallback, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import type { ChipProps } from "@mui/material/Chip";
import { API_END_POINTS } from "../../config/appURLConfig";
import RoomBookingModal from "./RoomBookingModal";

export interface Room {
  id: number;
  room_name: string;
  room_code: string;
  room_type: number;
  price: number | string;
  price_unit: string;
  capacity: number;
  capacity_label: string | null;
  image_path: string | null;
  image_alt: string | null;
  features: string[] | null;
  description: string | null;
  availability_status: number;
}

interface RoomsProps {
  onBookRoom: (room: Room) => void;
}

interface RoomStatus {
  label: string;
  color: ChipProps["color"];
}

const roomStatusConfig: Record<number, RoomStatus> = {
  1: { label: "Available", color: "success" },
  2: { label: "Occupied", color: "error" },
  3: { label: "Maintenance", color: "warning" },
  4: { label: "Inactive", color: "default" },
};

const Rooms: React.FC<RoomsProps> = ({ onBookRoom }) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [roomTab, setRoomTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);

  const handleBookRoom = (room: Room) => {
    if (Number(room.availability_status) !== 1) return;

    setSelectedRoom(room);
    setBookingOpen(true);
  };

  const handleCloseBooking = () => {
    setBookingOpen(false);
    setSelectedRoom(null);
  };
  const fetchRooms = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_END_POINTS.rooms);
      const text = await response.text();

      let result: {
        success?: boolean;
        message?: string;
        data?: Room[];
      };

      try {
        result = JSON.parse(text);
      } catch {
        console.error("Invalid rooms API response:", {
          status: response.status,
          contentType: response.headers.get("content-type"),
          body: text.slice(0, 300),
        });

        throw new Error(
          `The rooms API returned invalid JSON (HTTP ${response.status}).`,
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to fetch room details.");
      }

      if (!Array.isArray(result.data)) {
        throw new Error("The rooms API did not return a valid room list.");
      }

      // Normalize features if the backend returns JSON as a string.
      const normalizedRooms: Room[] = result.data.map((room) => {
        let features: unknown = room.features;

        if (typeof features === "string") {
          try {
            features = JSON.parse(features);
          } catch {
            features = [];
          }
        }

        return {
          ...room,
          features: Array.isArray(features)
            ? features.filter(
                (feature): feature is string => typeof feature === "string",
              )
            : [],
        };
      });

      console.log("Rooms loaded:", normalizedRooms);

      setRooms(normalizedRooms);
    } catch (err) {
      console.error("Fetch rooms error:", err);

      setError(err instanceof Error ? err.message : "Unable to load rooms.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchRooms();
  }, [fetchRooms]);

  const filteredRooms = rooms.filter(
    (room) => Number(room.room_type) === (roomTab === 0 ? 1 : 2),
  );

  const formatPrice = (price: number | string): string =>
    Number(price).toLocaleString("en-IN", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    });

  return (
    <Box
      component="section"
      id="rooms"
      sx={{
        py: { xs: 6, md: 10 },
        px: { xs: 2, md: 3 },
        backgroundColor: "#faf7f2",
      }}
    >
      {/* Section heading */}
      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Typography
          variant="overline"
          sx={{
            color: "#d4af37",
            fontWeight: 700,
            letterSpacing: 2,
          }}
        >
          COMFORTABLE STAY
        </Typography>

        <Typography
          variant="h4"
          sx={{
            fontWeight: 800,
            color: "#6d3b24",
            fontFamily: "serif",
          }}
        >
          Our Guest Rooms
        </Typography>

        <Typography variant="body1" sx={{ color: "#666", mt: 1 }}>
          Explore our comfortable AC and Non-AC rooms.
        </Typography>
      </Box>

      {/* AC / Non-AC tabs */}
      <Box sx={{ display: "flex", justifyContent: "center", mb: 5 }}>
        <Tabs
          value={roomTab}
          onChange={(_, value: number) => setRoomTab(value)}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{
            "& .MuiTab-root": {
              fontWeight: 700,
              color: "#6d3b24",
            },
            "& .Mui-selected": {
              color: "#d4af37 !important",
            },
            "& .MuiTabs-indicator": {
              backgroundColor: "#d4af37",
            },
          }}
        >
          <Tab label="AC Rooms" />
          <Tab label="Non-AC Rooms" />
        </Tabs>
      </Box>

      {/* Loading */}
      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress sx={{ color: "#6d3b24" }} />
        </Box>
      )}

      {/* Error */}
      {!loading && error && (
        <Box sx={{ maxWidth: 700, mx: "auto" }}>
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void fetchRooms()}
              >
                Retry
              </Button>
            }
          >
            {error}
          </Alert>
        </Box>
      )}

      {/* Empty state */}
      {!loading && !error && filteredRooms.length === 0 && (
        <Alert severity="info" sx={{ maxWidth: 700, mx: "auto" }}>
          No {roomTab === 0 ? "AC" : "Non-AC"} rooms found.
        </Alert>
      )}

      {/* Room cards */}
      {!loading && !error && filteredRooms.length > 0 && (
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 3,
            justifyContent: "center",
          }}
        >
          {filteredRooms.map((room) => {
            const status: RoomStatus = roomStatusConfig[
              Number(room.availability_status)
            ] ?? { label: "Unknown", color: "default" };

            const features = Array.isArray(room.features) ? room.features : [];

            const isAvailable = Number(room.availability_status) === 1;

            return (
              <Box
                key={room.id}
                sx={{
                  width: {
                    xs: "100%",
                    sm: "calc(50% - 16px)",
                    md: "calc(33.333% - 16px)",
                  },
                  display: "flex",
                }}
              >
                <Card
                  sx={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: 3,
                    overflow: "hidden",
                    backgroundColor: "#fff",
                    boxShadow: "0 4px 15px rgba(0,0,0,0.06)",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      transform: "translateY(-4px)",
                      boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                    },
                  }}
                >
                  {/* Room image */}
                  <CardMedia
                    component="img"
                    height="210"
                    image={
                      room.image_path
                        ? room.image_path.startsWith("http")
                          ? room.image_path
                          : `/${room.image_path.replace(/^\/+/, "")}`
                        : "/images/room-placeholder.jpg"
                    }
                    alt={room.image_alt || room.room_name}
                    sx={{ objectFit: "cover" }}
                  />

                  <CardContent sx={{ flexGrow: 1, p: 2.5 }}>
                    {/* Room name and status */}
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "flex-start",
                        gap: 1,
                        mb: 1.5,
                      }}
                    >
                      <Typography
                        variant="h6"
                        sx={{
                          fontWeight: 700,
                          color: "#6d3b24",
                          lineHeight: 1.4,
                        }}
                      >
                        {room.room_name}
                      </Typography>

                      <Chip
                        label={status.label}
                        color={status.color}
                        size="small"
                        variant="outlined"
                        sx={{ flexShrink: 0 }}
                      />
                    </Box>

                    {/* Room code */}
                    <Typography
                      variant="caption"
                      sx={{ color: "#888", display: "block", mb: 1 }}
                    >
                      Room Code: {room.room_code}
                    </Typography>

                    {/* Price */}
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 800,
                        color: "#b28b21",
                        mb: 1,
                      }}
                    >
                      ₹{formatPrice(room.price)}
                      <Typography
                        component="span"
                        variant="body2"
                        sx={{ color: "#777", fontWeight: 400 }}
                      >
                        {" "}
                        / {room.price_unit}
                      </Typography>
                    </Typography>

                    {/* Capacity */}
                    <Typography variant="body2" sx={{ color: "#666", mb: 2 }}>
                      <Box
                        component="span"
                        sx={{ fontWeight: 700, color: "#6d3b24" }}
                      >
                        Capacity:
                      </Box>{" "}
                      {room.capacity_label || `${room.capacity} Guests`}
                    </Typography>

                    {/* Description */}
                    {room.description && (
                      <Typography
                        variant="body2"
                        sx={{
                          color: "#666",
                          lineHeight: 1.8,
                          mb: 2,
                        }}
                      >
                        {room.description}
                      </Typography>
                    )}

                    {/* Features from database */}
                    {features.length > 0 && (
                      <Box sx={{ mb: 2 }}>
                        <Typography
                          variant="subtitle2"
                          sx={{
                            color: "#6d3b24",
                            fontWeight: 700,
                            mb: 1,
                          }}
                        >
                          Room Features
                        </Typography>

                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            flexWrap: "wrap",
                          }}
                        >
                          {features.map((feature, index) => (
                            <Chip
                              key={`${room.id}-${index}`}
                              label={feature}
                              size="small"
                              variant="outlined"
                              sx={{
                                borderColor: "#e5d5c8",
                                color: "#6d3b24",
                                backgroundColor: "#faf7f2",
                                maxWidth: "100%",
                                "& .MuiChip-label": {
                                  whiteSpace: "normal",
                                },
                              }}
                            />
                          ))}
                        </Box>
                      </Box>
                    )}

                    {features.length === 0 && (
                      <Typography
                        variant="body2"
                        sx={{ color: "#999", mb: 2, fontStyle: "italic" }}
                      >
                        No room features listed.
                      </Typography>
                    )}
                  </CardContent>

                  {/* Booking button */}
                  <CardActions sx={{ p: 2.5, pt: 0 }}>
                    <Button
                      fullWidth
                      variant="contained"
                      disabled={!isAvailable}
                      onClick={() => handleBookRoom(room)}
                      sx={{
                        backgroundColor: "#6d3b24",
                        color: "#fff",
                        fontWeight: 700,
                        borderRadius: "20px",
                        py: 1.2,
                        "&:hover": {
                          backgroundColor: "#522b1a",
                        },
                        "&.Mui-disabled": {
                          backgroundColor: "#ccc",
                          color: "#666",
                        },
                      }}
                    >
                      {isAvailable ? "Book Room" : status.label}
                    </Button>
                  </CardActions>
                </Card>
              </Box>
            );
          })}
        </Box>
      )}
      <RoomBookingModal
        open={bookingOpen}
        room={selectedRoom}
        onClose={handleCloseBooking}
        onSuccess={() => void fetchRooms()}
      />
    </Box>
  );
};

export default Rooms;
