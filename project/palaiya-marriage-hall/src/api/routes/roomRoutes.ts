import { Router } from "express";
import prisma from "../prisma";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const rooms = await prisma.m_rooms.findMany({
      where: {
        deleted_flg: 0,
        availability_status: 1,
      },
      orderBy: [{ room_type: "asc" }, { id: "asc" }],
      select: {
        id: true,
        room_name: true,
        room_code: true,
        room_type: true,
        price: true,
        price_unit: true,
        capacity: true,
        capacity_label: true,
        image_path: true,
        image_alt: true,
        features: true,
        description: true,
        availability_status: true,
      },
    });

    const data = rooms.map((room) => {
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
        features: Array.isArray(features) ? features : [],
      };
    });

    console.log(`room ${data.length} `);
    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    console.error("Get rooms error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch room details",
    });
  }
});

export default router;
