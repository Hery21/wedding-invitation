/*
 * EVERYTHING YOU NEED TO EDIT IS IN THIS FILE.
 * All names, addresses and account numbers below are placeholders.
 */
window.WEDDING = {
  // Paste the Google Apps Script web app URL here (see README.md).
  // While this is empty the page runs in preview mode and saves nothing.
  sheetsUrl: "",

  bride: {
    nickname: "Amelia",
    fullName: "Amelia Placeholder",
    father: "Mr. Father of the Bride",
    mother: "Mrs. Mother of the Bride",
    instagram: "bride.username", // leave "" to hide
  },
  groom: {
    nickname: "Nathan",
    fullName: "Nathan Placeholder",
    father: "Mr. Father of the Groom",
    mother: "Mrs. Mother of the Groom",
    instagram: "groom.username",
  },

  date: "2027-03-20", // YYYY-MM-DD
  countdownTo: "2027-03-20T09:00:00+07:00", // +07:00 is Jakarta time

  quote:
    "Two families, one table; two paths, one door. With grateful hearts, we step through it together.",

  stories: [
    { title: "The First Cup", text: "Placeholder: tell the story of how you met, in two or three sentences.", photo: "assets/photos/story-1.svg" },
    { title: "The Question", text: "Placeholder: tell the story of the proposal, in two or three sentences.", photo: "assets/photos/story-2.svg" },
    { title: "The Road Ahead", text: "Placeholder: share what comes next, in two or three sentences.", photo: "assets/photos/story-3.svg" },
  ],

  events: [
    { title: "Tea Ceremony", date: "2027-03-20", time: "09:00 – 11:00", venue: "Family Residence", address: "Street Name No. 1, Jakarta", map: "" },
    { title: "Reception", date: "2027-03-20", time: "18:30 – 21:30", venue: "Ballroom Name", address: "Street Name No. 2, Jakarta", map: "" },
    // map: paste a Google Maps link. When empty, the button searches for the venue and address.
  ],

  dressCode: [
    { name: "Ivory", color: "#F3E8D8" },
    { name: "Gold", color: "#D6B676" },
    { name: "Lacquer red", color: "#7A1A20" },
    { name: "Ink", color: "#1E1416" },
  ],

  gift: {
    accounts: [
      { bank: "Bank name", number: "0000000000", holder: "Account holder", qr: "" }, // qr: image path, optional
      { bank: "Bank name", number: "0000000000", holder: "Account holder", qr: "" },
    ],
    // Leave address "" to hide the "Send a gift" tab.
    delivery: { name: "Recipient name", phone: "0800 0000 0000", address: "Delivery address, city, postcode" },
  },

  closing: "Your presence and your blessings would mean the world to us and our families.",

  // Example: "assets/music/song.mp3". Leave "" for no music (the button is hidden).
  music: "",

  // Replace each file with your own photo and update the path, e.g. "assets/photos/cover.jpg".
  photos: {
    cover: "assets/photos/cover.svg",
    opening: "assets/photos/opening.svg",
    bride: "assets/photos/bride.svg",
    groom: "assets/photos/groom.svg",
    storyMain: "assets/photos/story-main.svg",
    events: "assets/photos/events.svg",
    closing: "assets/photos/closing.svg",
  },
  gallery: [
    "assets/photos/gallery-1.svg",
    "assets/photos/gallery-2.svg",
    "assets/photos/gallery-3.svg",
    "assets/photos/gallery-4.svg",
    "assets/photos/gallery-5.svg",
    "assets/photos/gallery-6.svg",
    "assets/photos/gallery-7.svg",
    "assets/photos/gallery-8.svg",
  ],
};
