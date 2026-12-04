import { ObjectId } from "mongodb";
import { db } from "../../config/db.ts";
export type TrainInput = Omit<Train, "_id">;
type Money = {
    amountMinor: number; // BDT paisa
    currency: "BDT";
};

export type Train = {
    _id: ObjectId;
    name: string;
    number: string;
    origin: string;
    destination: string;
    departureTime: string;
    arrivalTime: string;
    timezone: "Asia/Dhaka";
    fare: Money;
    capacity: 100;
    confirmedCount: number;
    // Better Auth user id of the staff member who created the train. Guards
    // future edit/delete/read-own rules; legacy rows may not have it.
    createdBy?: string;
    createdAt: Date;
    updatedAt: Date;
};

const train: Train = {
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
    createdAt: new Date(),
    updatedAt: new Date(),
};

export const trainCollection = db.collection<Train>('trains')