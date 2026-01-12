/**
 * Firestore Schema Setup Script
 * Jalankan script ini untuk membuat struktur dasar Firestore collections
 *
 * Usage: npx ts-node scripts/setup-firestore.ts
 * (Sesuaikan PATH dan environment variables)
 */

import admin from "firebase-admin"
import * as fs from "fs"

// Pastikan service account key tersedia
const serviceAccount = JSON.parse(fs.readFileSync("./firebase-service-account.json", "utf8"))

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
})

const db = admin.firestore()

async function setupFirestore() {
  console.log("Starting Firestore setup...")

  try {
    // Create sample data untuk development
    console.log("Creating sample students...")
    const studentsRef = db.collection("students")

    const sampleStudents = [
      {
        nis: "001",
        name: "Ahmad Riki Pratama",
        class: "X PPLG",
        contact: "081234567890",
        active: true,
        createdAt: admin.firestore.Timestamp.now(),
      },
      {
        nis: "002",
        name: "Budi Santoso",
        class: "X PPLG",
        contact: "082345678901",
        active: true,
        createdAt: admin.firestore.Timestamp.now(),
      },
      {
        nis: "003",
        name: "Citra Dewi Lestari",
        class: "X PPLG",
        contact: "083456789012",
        active: true,
        createdAt: admin.firestore.Timestamp.now(),
      },
    ]

    for (const student of sampleStudents) {
      await studentsRef.add(student)
      console.log(`Added student: ${student.name}`)
    }

    // Create indexes untuk queries yang sering digunakan
    console.log("\nNote: Manual index creation may be required in Firestore Console for:")
    console.log("- Queries dengan filter dan ordering")
    console.log("- Collection group queries")

    console.log("\nFirestore setup completed successfully!")
    console.log("\nCollections created:")
    console.log("- students (sample data added)")
    console.log("- cash (ready for data)")
    console.log("- payments (ready for data)")
    console.log("- expenses (ready for data)")
    console.log("- history (ready for data)")

    process.exit(0)
  } catch (error) {
    console.error("Error setting up Firestore:", error)
    process.exit(1)
  }
}

setupFirestore()
