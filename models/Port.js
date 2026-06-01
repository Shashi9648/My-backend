import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  title: String,
  description: String,
  image: String
});

const portSchema = new mongoose.Schema(
  {
    name: String,

    email: {
      type: String,
      required: true,
      unique: true
    },

    phone: String,
    role: String,
    about: String,

    skills: Array,

    education: Array,
    experience: String,

    profileImage: String,

    projects: [projectSchema]
  },
  { timestamps: true }
);

export default mongoose.model("Port", portSchema);