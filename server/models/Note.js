import mongoose from "mongoose";

const noteSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  content: { type: String, required: true, maxlength: 20000 },
  sourceFileName: { type: String, default: "" }
}, { timestamps: true });

export default mongoose.model("Note", noteSchema);
