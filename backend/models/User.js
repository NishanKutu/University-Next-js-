import mongoose from "mongoose";
import bcrypt from "bcryptjs";

export function normalizePortalRole(role) {
  const raw = String(role || "")
    .trim()
    .toLowerCase();
  if (raw === "faculty" || raw === "teacher" || raw === "staff") {
    return "faculty";
  }
  if (raw === "student") {
    return "student";
  }
  return "admin";
}

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ["Super Admin", "admin", "faculty", "student"],
      default: "admin",
    },
    department: {
      type: String,
      trim: true,
      default: "",
    },
    programme: {
      type: String,
      trim: true,
      default: "",
    },
    semester: {
      type: String,
      trim: true,
      default: "Semester 1",
    },
    section: {
      type: String,
      trim: true,
      default: "",
    },
    subRole: {
      type: String,
      trim: true,
      default: "",
    },
    registrationCode: {
      type: String,
      trim: true,
      default: "",
    },
    active: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.models.User || mongoose.model("User", userSchema);
export default User;
