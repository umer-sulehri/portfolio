/** Community photos from Umer's LinkedIn posts. Captions follow the text of those posts. */
export type GalleryPhoto = { src: string; width: number; height: number; title: string; detail: string; alt: string };

export const communityGallery: GalleryPhoto[] = [
  {
    src: "/images/community/ai-seekho.jpg",
    width: 1332,
    height: 872,
    title: "AI Seekho Builder's Day",
    detail: "University of Central Punjab, 19 July 2026",
    alt: "A full auditorium of attendees at AI Seekho Builder's Day in Lahore",
  },
  {
    src: "/images/community/build-with-ai-4.jpg",
    width: 681,
    height: 900,
    title: "Build with AI, workshop 4",
    detail: "LUMS Startup Week, 25 April 2026",
    alt: "Umer holding a LUMS gift bag with a host in front of the workshop screen",
  },
  {
    src: "/images/community/build-with-ai-7.jpg",
    width: 509,
    height: 900,
    title: "Build with AI, workshop 7",
    detail: "InvoZone",
    alt: "Umer handing an InvoZone gift bag to a participant",
  },
  {
    src: "/images/community/build-with-ai-6.jpg",
    width: 1228,
    height: 882,
    title: "Build with AI, workshop 6",
    detail: "Beyond ONE, on agentic systems",
    alt: "A selfie of the organising team with the workshop audience behind them",
  },
  {
    src: "/images/community/build-with-ai-3.jpg",
    width: 1297,
    height: 900,
    title: "Build with AI, workshop 3",
    detail: "Arbisoft, on Gemini CLI",
    alt: "Participants working on laptops while a speaker presents at Arbisoft",
  },
  {
    src: "/images/community/build-with-ai-5.jpg",
    width: 1228,
    height: 882,
    title: "Build with AI, workshop 5",
    detail: "PureLogics, on AI agents",
    alt: "A speaker beside a projector screen at PureLogics",
  },
];
