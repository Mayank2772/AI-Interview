import mongoose from "mongoose";

const connectDB = async()=>{
    try {
        await mongoose.connect(process.env.MONGODB_URL)
        console.log("Database Connected Successfully")
    } catch (error) {
        console.log(`Database Error ${error}`)
    }
}

export  default connectDB