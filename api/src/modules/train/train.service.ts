import { trainCollection, type Train } from "./train.model.ts";
import { ObjectId } from "mongodb";

export type NewTrain = {
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    fare: { amountMinor: number; currency: "BDT" };
    createdBy: string;
};

export type TrainFilters = {
    origin?: string;
    destination?: string;
};

function escapeRegExp(value: string) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
}

const loadTrains = async (filters: TrainFilters = {}): Promise<Train[]> => {
    const query: Record<string, RegExp> = {}

    // Station names are matched as case-insensitive substrings so partial
    // input like "Dha" still finds "Dhaka". Date matching stays deferred
    // under DAMB-001.
    if (filters.origin) {
        query.origin = new RegExp(escapeRegExp(filters.origin), "i")
    }
    if (filters.destination) {
        query.destination = new RegExp(escapeRegExp(filters.destination), "i")
    }

    const cursor = await trainCollection.find(query)
    return cursor.toArray()
}

const createTrain = async (input: NewTrain): Promise<Train> => {
    const now = new Date()
    const train: Train = {
        _id: new ObjectId(),
        ...input,
        timezone: "Asia/Dhaka",
        capacity: 100,
        confirmedCount: 0,
        createdAt: now,
        updatedAt: now,
    }

    await trainCollection.insertOne(train)
    return train
}

export default {
    loadTrains,
    createTrain,
}
// type TrainInput = Omit<Train, "_id">;

const fakeTrains: Train[] = [
    {
        _id: new ObjectId(),
        name: "Dhaka Express",
        number: "EX-101",
        origin: "Dhaka",
        destination: "Chattogram",
        departureTime: "08:30",
        arrivalTime: "17:45",
        timezone: "Asia/Dhaka",
        fare: { amountMinor: 85000, currency: "BDT" },
        capacity: 100,
        confirmedCount: 0,
        createdAt: new Date("2026-12-02T08:00:00.000Z"),
        updatedAt: new Date("2026-12-02T08:00:00.000Z"),
    },
    {
        _id: new ObjectId(),
        name: "Sonar Bangla Express",
        number: "SB-702",
        origin: "Dhaka",
        destination: "Chattogram",
        departureTime: "07:00",
        arrivalTime: "12:20",
        timezone: "Asia/Dhaka",
        fare: { amountMinor: 95000, currency: "BDT" },
        capacity: 100,
        confirmedCount: 0,
        createdAt: new Date("2026-12-02T08:30:00.000Z"),
        updatedAt: new Date("2026-12-02T08:30:00.000Z"),
    },
    {
        _id: new ObjectId(),
        name: "Parabat Express",
        number: "PB-709",
        origin: "Dhaka",
        destination: "Sylhet",
        departureTime: "06:20",
        arrivalTime: "13:00",
        timezone: "Asia/Dhaka",
        fare: { amountMinor: 65000, currency: "BDT" },
        capacity: 100,
        confirmedCount: 0,
        createdAt: new Date("2026-12-02T09:00:00.000Z"),
        updatedAt: new Date("2026-12-02T09:00:00.000Z"),
    },
];