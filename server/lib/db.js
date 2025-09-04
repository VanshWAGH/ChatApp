import mongoose from "mongoose";

// function to connect to database
export const connectDb = async () => {
  try {
    mongoose.connection.on("connected", () => {
      console.log("Mongoose connected to db");
    });

    await mongoose.connect(`${process.env.MONGODB_URI}/chatapp`, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
  } catch (error) {
    console.log("Database connection error:", error);
  }
};
