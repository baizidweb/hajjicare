import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connectDB } from "@/lib/mongodb";
import StorePage from "@/models/StorePage";

const staticPages = {
  about: {
    title: "About HajjiCare",
    bnTitle: "হাজ্জিকেয়ার সম্পর্কে",
    eyebrow: "OUR PURPOSE",
    description: "Thoughtful essentials for a more prepared Hajj and Umrah journey.",
    bnDescription: "হজ ও উমরাহর প্রস্তুতিকে আরও সহজ করতে প্রয়োজনীয় সামগ্রীর নির্ভরযোগ্য ঠিকানা।",
    sections: [
      {
        heading: "A little more prepared, a little more at ease",
        bnHeading: "প্রস্তুতি হোক আরও সহজ ও স্বস্তির",
        paragraphs: [
          ["HajjiCare is a dedicated online store for practical Hajj, Umrah and Islamic lifestyle essentials. We bring useful items together so pilgrims and their families can spend less time searching and more time preparing for the journey ahead.", "HajjiCare হলো হজ, উমরাহ ও ইসলামিক লাইফস্টাইলের প্রয়োজনীয় সামগ্রীর অনলাইন স্টোর। প্রয়োজনীয় পণ্য এক জায়গায় তুলে ধরাই আমাদের লক্ষ্য, যেন হাজি ও তাঁদের পরিবার প্রস্তুতির কাজে আরও স্বাচ্ছন্দ্য পান।"],
          ["From travel accessories to everyday essentials, our focus is on clear product information, a straightforward shopping experience and helpful customer service.", "ভ্রমণ-সহায়ক সামগ্রী থেকে দৈনন্দিন প্রয়োজন—আমাদের গুরুত্ব হলো পণ্যের স্পষ্ট তথ্য, সহজ কেনাকাটার অভিজ্ঞতা এবং সহযোগিতাপূর্ণ কাস্টমার সার্ভিস।"],
        ],
      },
      {
        heading: "What matters to us",
        bnHeading: "আমাদের অঙ্গীকার",
        bullets: [
          ["Useful selection", "প্রয়োজনভিত্তিক পণ্য নির্বাচন", "We focus on products that serve a practical purpose before and during the journey.", "যাত্রার আগে ও চলাকালে কাজে লাগে—এমন প্রয়োজনীয় পণ্যের ওপর গুরুত্ব দিই।"],
          ["Clear information", "স্বচ্ছ পণ্যের তথ্য", "Product details and prices should be easy to understand before you order.", "অর্ডারের আগেই পণ্যের বিবরণ ও মূল্য যেন সহজে বোঝা যায়, সেটি নিশ্চিত করতে চাই।"],
          ["Helpful support", "সহযোগিতাপূর্ণ সেবা", "We aim to make it easier to get help with products, orders and delivery.", "পণ্য, অর্ডার ও ডেলিভারি বিষয়ে সহায়তা পাওয়া সহজ করাই আমাদের লক্ষ্য।"],
        ],
      },
    ],
    cta: { title: "Preparing for your journey?", bnTitle: "আপনার যাত্রার প্রস্তুতি নিচ্ছেন?", text: "Explore practical essentials selected for Hajj and Umrah.", bnText: "হজ ও উমরাহর প্রয়োজনীয় সামগ্রী দেখে নিন।", label: "Explore products", href: "/" },
  },
  contact: {
    title: "Contact Us",
    bnTitle: "যোগাযোগ করুন",
    eyebrow: "WE'RE HERE TO HELP",
    description: "Have a question about a product, order or delivery? Start here.",
    bnDescription: "পণ্য, অর্ডার অথবা ডেলিভারি নিয়ে কোনো প্রশ্ন আছে? আমরা সহযোগিতা করতে প্রস্তুত।",
    sections: [
      {
        heading: "How can we help?",
        bnHeading: "কীভাবে সহযোগিতা করতে পারি?",
        paragraphs: [
          ["Our support team can help with product information, order updates, delivery questions and general shopping assistance. For an existing order, please keep your order number and checkout phone number ready.", "পণ্যের তথ্য, অর্ডারের আপডেট, ডেলিভারি এবং কেনাকাটা-সংক্রান্ত সাধারণ বিষয়ে আমাদের সাপোর্ট টিম সহযোগিতা করতে পারে। আগে করা অর্ডার সম্পর্কে জানতে অর্ডার নম্বর ও চেকআউটে দেওয়া ফোন নম্বরটি কাছে রাখুন।"],
          ["Use the contact options published in the website header or footer. We do not display unverified phone numbers or email addresses on this page.", "ওয়েবসাইটের হেডার বা ফুটারে প্রকাশিত যোগাযোগের মাধ্যম ব্যবহার করুন। যাচাই করা হয়নি—এমন ফোন নম্বর বা ইমেইল এখানে দেওয়া হচ্ছে না।"],
        ],
      },
      {
        heading: "Before you contact us",
        bnHeading: "যোগাযোগের আগে",
        bullets: [
          ["Order enquiry", "অর্ডার-সংক্রান্ত প্রশ্ন", "Share your order number and the phone number used at checkout.", "অর্ডার নম্বর এবং চেকআউটে ব্যবহৃত ফোন নম্বর জানান।"],
          ["Product enquiry", "পণ্য-সংক্রান্ত প্রশ্ন", "Mention the product name or share its product page link.", "পণ্যের নাম অথবা পণ্য পেজের লিংক উল্লেখ করুন।"],
          ["Delivery enquiry", "ডেলিভারি-সংক্রান্ত প্রশ্ন", "Include your delivery area and order number, if already placed.", "ডেলিভারির এলাকা এবং অর্ডার করা থাকলে অর্ডার নম্বর জানান।"],
        ],
      },
    ],
    cta: { title: "Already placed an order?", bnTitle: "ইতোমধ্যে অর্ডার করেছেন?", text: "Check the latest available status from the order tracking page.", bnText: "অর্ডার ট্র্যাকিং পেজ থেকে আপনার অর্ডারের সর্বশেষ অবস্থা দেখুন।", label: "Track an order", href: "/track/order" },
  },
  faq: {
    title: "Frequently Asked Questions",
    bnTitle: "সাধারণ জিজ্ঞাসা",
    eyebrow: "QUICK ANSWERS",
    description: "Helpful answers about shopping, payments, delivery and orders.",
    bnDescription: "কেনাকাটা, পেমেন্ট, ডেলিভারি ও অর্ডার সম্পর্কে প্রয়োজনীয় উত্তর।",
    faqs: [
      ["How do I place an order?", "কীভাবে অর্ডার করব?", "Browse the store, open a product, choose the available options and add it to your cart. Open the cart drawer and continue to checkout to submit your delivery details.", "স্টোর থেকে পণ্য বেছে নিয়ে পেজে থাকা অপশন অনুযায়ী কার্টে যোগ করুন। কার্ট ড্রয়ার খুলে চেকআউটে গিয়ে ডেলিভারির তথ্য দিয়ে অর্ডার সম্পন্ন করুন।"],
      ["Do I need an account to order?", "অর্ডার করতে কি অ্যাকাউন্ট লাগবে?", "You can browse products without signing in. If checkout requires an account for a particular payment or account feature, follow the prompt shown at checkout.", "সাইন ইন ছাড়াই পণ্য দেখা যাবে। নির্দিষ্ট কোনো পেমেন্ট বা অ্যাকাউন্ট সুবিধার জন্য সাইন ইন প্রয়োজন হলে চেকআউটে নির্দেশনা দেখানো হবে।"],
      ["How can I track my order?", "অর্ডার কীভাবে ট্র্যাক করব?", "Visit Track Order and enter the order details requested on that page. For help, contact support with your order number.", "Track Order পেজে গিয়ে চাওয়া অর্ডারের তথ্য দিন। প্রয়োজনে অর্ডার নম্বরসহ সাপোর্টে যোগাযোগ করুন।"],
      ["What payment methods are available?", "কোন কোন পেমেন্ট পদ্ধতি আছে?", "Cash on Delivery is available where shown at checkout. Any online payment option will be presented only when it is enabled for your order.", "চেকআউটে দেখানো থাকলে ক্যাশ অন ডেলিভারি ব্যবহার করতে পারবেন। অনলাইন পেমেন্ট চালু থাকলেই কেবল আপনার অর্ডারের জন্য সেই অপশন দেখানো হবে।"],
      ["How much is delivery?", "ডেলিভারি চার্জ কত?", "The current standard delivery charge is ৳70 inside Dhaka and ৳100 outside Dhaka. The final charge shown at checkout is the applicable amount for your order.", "বর্তমান সাধারণ ডেলিভারি চার্জ ঢাকার ভেতরে ৳৭০ এবং ঢাকার বাইরে ৳১০০। আপনার অর্ডারের ক্ষেত্রে চেকআউটে প্রদর্শিত চার্জই প্রযোজ্য।"],
      ["Can I change or cancel an order?", "অর্ডার পরিবর্তন বা বাতিল করা যাবে?", "Contact support as soon as possible with your order number. A change or cancellation may depend on the order's fulfilment status.", "অর্ডার নম্বরসহ যত দ্রুত সম্ভব সাপোর্টে যোগাযোগ করুন। অর্ডার প্রস্তুত বা পাঠানোর পর্যায়ের ওপর পরিবর্তন বা বাতিলের সুযোগ নির্ভর করতে পারে।"],
      ["What should I do if an item is damaged or incorrect?", "পণ্য নষ্ট বা ভুল হলে কী করব?", "Contact support promptly and share your order number with clear photos of the item and its packaging, where possible. The team will review the issue and guide you.", "সম্ভব হলে পণ্য ও প্যাকেজিংয়ের পরিষ্কার ছবি এবং অর্ডার নম্বরসহ দ্রুত সাপোর্টে যোগাযোগ করুন। বিষয়টি পর্যালোচনা করে পরবর্তী করণীয় জানানো হবে।"],
    ],
    cta: { title: "Didn't find your answer?", bnTitle: "আপনার প্রশ্নের উত্তর পাননি?", text: "Our support team can help with order and product questions.", bnText: "অর্ডার ও পণ্য সম্পর্কে জানতে সাপোর্ট টিমের সঙ্গে যোগাযোগ করুন।", label: "Get support", href: "/page/support" },
  },
  support: {
    title: "Customer Support",
    bnTitle: "কাস্টমার সাপোর্ট",
    eyebrow: "HOW CAN WE HELP?",
    description: "Guidance for product questions, order updates and delivery concerns.",
    bnDescription: "পণ্য, অর্ডারের আপডেট ও ডেলিভারি-সংক্রান্ত সহায়তা।",
    sections: [
      {
        heading: "Order and delivery help",
        bnHeading: "অর্ডার ও ডেলিভারি সহায়তা",
        paragraphs: [
          ["For an order enquiry, keep your order number and the phone number used at checkout ready. You can also use the Track Order page to check the status available for your order.", "অর্ডার সম্পর্কে জানতে অর্ডার নম্বর ও চেকআউটে ব্যবহৃত ফোন নম্বর কাছে রাখুন। অর্ডারের বর্তমান অবস্থা দেখতে Track Order পেজও ব্যবহার করতে পারেন।"],
          ["If your parcel appears delayed or the delivery details need attention, contact us through the website's published contact options.", "পার্সেল আসতে দেরি হলে অথবা ডেলিভারির তথ্য সংশোধন প্রয়োজন হলে ওয়েবসাইটে প্রকাশিত যোগাযোগের মাধ্যম ব্যবহার করে আমাদের জানান।"],
        ],
      },
      {
        heading: "Product and after-sales help",
        bnHeading: "পণ্য ও বিক্রয়-পরবর্তী সহায়তা",
        paragraphs: [
          ["If you need more information before ordering, share the product name or page link. If an item arrives damaged or differs from what you ordered, contact support with your order number and clear photos.", "অর্ডারের আগে আরও তথ্য প্রয়োজন হলে পণ্যের নাম বা পেজের লিংক জানান। পণ্য ক্ষতিগ্রস্ত অবস্থায় এলে বা অর্ডারের সঙ্গে না মিললে অর্ডার নম্বর ও পরিষ্কার ছবি দিয়ে সাপোর্টে যোগাযোগ করুন।"],
        ],
      },
      {
        heading: "Make your request easier to resolve",
        bnHeading: "দ্রুত সমাধানের জন্য",
        bullets: [
          ["Order number", "অর্ডার নম্বর", "Include it in every message about an existing order.", "আগের অর্ডার সম্পর্কে প্রতিটি বার্তায় এটি উল্লেখ করুন।"],
          ["Relevant details", "প্রাসঙ্গিক তথ্য", "Explain what happened and what outcome you need.", "কী ঘটেছে এবং কী ধরনের সমাধান চান তা স্পষ্ট করে জানান।"],
          ["Photos, when relevant", "প্রয়োজনে ছবি", "Attach clear photos for damaged, missing or incorrect items.", "পণ্য নষ্ট, অনুপস্থিত বা ভুল হলে পরিষ্কার ছবি দিন।"],
        ],
      },
    ],
    cta: { title: "Need an order update?", bnTitle: "অর্ডারের আপডেট জানতে চান?", text: "Open the tracking page to check your order.", bnText: "আপনার অর্ডারের অবস্থা দেখতে ট্র্যাকিং পেজে যান।", label: "Track order", href: "/track/order" },
  },
  shipping: {
    title: "Shipping & Delivery",
    bnTitle: "শিপিং ও ডেলিভারি",
    eyebrow: "DELIVERY INFORMATION",
    description: "What to know about delivery charges and receiving your HajjiCare order.",
    bnDescription: "ডেলিভারি চার্জ ও HajjiCare-এর অর্ডার গ্রহণ সম্পর্কে প্রয়োজনীয় তথ্য।",
    sections: [
      {
        heading: "Delivery coverage",
        bnHeading: "ডেলিভারি এলাকা",
        paragraphs: [
          ["HajjiCare accepts orders for delivery in Bangladesh where service is available. Please enter a complete and reachable delivery address, including area, district and a working contact number.", "সেবা চালু রয়েছে—এমন বাংলাদেশের ঠিকানায় HajjiCare অর্ডার গ্রহণ করে। এলাকা, জেলা এবং সচল ফোন নম্বরসহ সম্পূর্ণ ও যোগাযোগযোগ্য ডেলিভারি ঠিকানা দিন।"],
        ],
      },
      {
        heading: "Standard delivery charges",
        bnHeading: "সাধারণ ডেলিভারি চার্জ",
        rates: [["Inside Dhaka", "ঢাকার ভেতরে", "৳70"], ["Outside Dhaka", "ঢাকার বাইরে", "৳100"]],
        paragraphs: [
          ["These are the current standard charges configured for the store. The final delivery charge for your order is the amount displayed during checkout before you confirm the order.", "এগুলো স্টোরে সেট করা বর্তমান সাধারণ চার্জ। অর্ডার নিশ্চিত করার আগে চেকআউটে আপনার অর্ডারের জন্য প্রদর্শিত চূড়ান্ত চার্জ দেখে নিন।"],
        ],
      },
      {
        heading: "Receiving your parcel",
        bnHeading: "পার্সেল গ্রহণ",
        bullets: [
          ["Keep your phone reachable", "ফোন সচল রাখুন", "The delivery team may need to contact you to confirm directions or availability.", "ঠিকানা বা পার্সেল গ্রহণের বিষয়ে ডেলিভারি টিম যোগাযোগ করতে পারে।"],
          ["Check the parcel", "পার্সেল পরীক্ষা করুন", "Check the parcel and items when it is handed over. Report any concern to support promptly.", "পার্সেল হাতে পাওয়ার সময় প্যাকেট ও পণ্য পরীক্ষা করুন। কোনো সমস্যা থাকলে দ্রুত সাপোর্টে জানান।"],
          ["Update address details", "ঠিকানা আপডেট", "Contact support as early as possible if your delivery information needs correction.", "ডেলিভারির তথ্য সংশোধন প্রয়োজন হলে যত দ্রুত সম্ভব সাপোর্টে যোগাযোগ করুন।"],
        ],
      },
    ],
    cta: { title: "Want to know where your parcel is?", bnTitle: "আপনার পার্সেল কোথায় জানতে চান?", text: "Check the order status online.", bnText: "অনলাইনে অর্ডারের অবস্থা দেখে নিন।", label: "Track your order", href: "/track/order" },
  },
  returns: {
    title: "Returns & Refunds",
    bnTitle: "রিটার্ন ও রিফান্ড",
    eyebrow: "AFTER-SALES CARE",
    description: "How to contact us if something is not right with your order.",
    bnDescription: "আপনার অর্ডারে কোনো সমস্যা থাকলে কীভাবে আমাদের জানাবেন।",
    sections: [
      {
        heading: "Contact us before returning an item",
        bnHeading: "পণ্য ফেরত দেওয়ার আগে যোগাযোগ করুন",
        paragraphs: [
          ["If an item is damaged, incorrect or missing, contact HajjiCare support as soon as possible. Share your order number, a short description of the issue and clear photos where relevant. Please wait for return instructions before sending any item back.", "কোনো পণ্য ক্ষতিগ্রস্ত, ভুল বা অনুপস্থিত হলে যত দ্রুত সম্ভব HajjiCare সাপোর্টে জানান। অর্ডার নম্বর, সমস্যার সংক্ষিপ্ত বিবরণ এবং প্রাসঙ্গিক ক্ষেত্রে পরিষ্কার ছবি দিন। ফেরত পাঠানোর আগে আমাদের নির্দেশনার জন্য অপেক্ষা করুন।"],
        ],
      },
      {
        heading: "Review and resolution",
        bnHeading: "পর্যালোচনা ও সমাধান",
        paragraphs: [
          ["Our team will review the information and confirm the next step. Depending on the circumstances and applicable policy, a resolution may involve a replacement, return or refund. Eligibility is assessed for each case; a refund or replacement is not automatic.", "আমাদের টিম দেওয়া তথ্য পর্যালোচনা করে পরবর্তী পদক্ষেপ জানাবে। পরিস্থিতি ও প্রযোজ্য নীতিমালা অনুযায়ী সমাধান হিসেবে পণ্য পরিবর্তন, ফেরত বা রিফান্ড বিবেচিত হতে পারে। প্রতিটি অনুরোধ আলাদাভাবে যাচাই করা হবে; রিফান্ড বা পরিবর্তন স্বয়ংক্রিয় নয়।"],
        ],
      },
      {
        heading: "Please keep these details",
        bnHeading: "যে তথ্যগুলো প্রস্তুত রাখবেন",
        bullets: [
          ["Order number", "অর্ডার নম্বর", "The reference for your purchase.", "আপনার কেনাকাটার রেফারেন্স।"],
          ["Item details", "পণ্যের তথ্য", "The product name and quantity affected.", "সমস্যাযুক্ত পণ্যের নাম ও পরিমাণ।"],
          ["Supporting photos", "সহায়ক ছবি", "Clear photos of the item and packaging, if the issue is visible.", "সমস্যা দৃশ্যমান হলে পণ্য ও প্যাকেজিংয়ের পরিষ্কার ছবি।"],
        ],
      },
    ],
    cta: { title: "Need help with an order?", bnTitle: "অর্ডার নিয়ে সহায়তা প্রয়োজন?", text: "Contact our support team with your order details.", bnText: "অর্ডারের তথ্যসহ সাপোর্ট টিমের সঙ্গে যোগাযোগ করুন।", label: "Contact support", href: "/page/contact" },
  },
  privacy: {
    title: "Privacy Policy",
    bnTitle: "গোপনীয়তা নীতিমালা",
    eyebrow: "YOUR PRIVACY",
    description: "A clear overview of how information is used when you shop with HajjiCare.",
    bnDescription: "HajjiCare-এ কেনাকাটার সময় আপনার তথ্য কীভাবে ব্যবহৃত হয় তার সংক্ষিপ্ত বিবরণ।",
    updated: "16 December 2026",
    sections: [
      {
        heading: "Information you provide",
        bnHeading: "আপনার দেওয়া তথ্য",
        paragraphs: [
          ["When you create an account, place an order or contact support, you may provide information such as your name, email address, phone number, delivery address and order details. You may also provide information in messages sent to our support team.", "অ্যাকাউন্ট তৈরি, অর্ডার বা সাপোর্টে যোগাযোগের সময় আপনার নাম, ইমেইল, ফোন নম্বর, ডেলিভারি ঠিকানা ও অর্ডারের তথ্য দিতে হতে পারে। সাপোর্ট টিমকে পাঠানো বার্তার তথ্যও এর অন্তর্ভুক্ত।"],
        ],
      },
      {
        heading: "How we use information",
        bnHeading: "তথ্য কী কাজে ব্যবহার হয়",
        bullets: [
          ["Order fulfilment", "অর্ডার সম্পন্ন করা", "To confirm, process, deliver and provide updates about your purchases.", "আপনার কেনাকাটা নিশ্চিত, প্রক্রিয়াকরণ, ডেলিভারি ও আপডেট দিতে।"],
          ["Account services", "অ্যাকাউন্ট সেবা", "To provide sign-in, account and order-history features.", "সাইন-ইন, অ্যাকাউন্ট ও অর্ডার হিস্ট্রির সুবিধা দিতে।"],
          ["Customer support", "কাস্টমার সাপোর্ট", "To respond to questions and resolve order-related issues.", "প্রশ্নের উত্তর ও অর্ডার-সংক্রান্ত সমস্যা সমাধান করতে।"],
          ["Site operation and security", "সাইট পরিচালনা ও নিরাপত্তা", "To maintain the service, protect accounts and help prevent misuse.", "সেবা সচল রাখা, অ্যাকাউন্ট সুরক্ষা ও অপব্যবহার প্রতিরোধে সহায়তা করতে।"],
        ],
      },
      {
        heading: "Sharing and protection",
        bnHeading: "তথ্য শেয়ার ও সুরক্ষা",
        paragraphs: [
          ["Information may be shared with service providers involved in operating the store, processing payments or delivering orders, only as needed to provide the relevant service or meet legal obligations. We do not ask you to send passwords or one-time security codes to customer support.", "স্টোর পরিচালনা, পেমেন্ট প্রক্রিয়াকরণ বা ডেলিভারির কাজে যুক্ত সেবা প্রদানকারীর সঙ্গে প্রয়োজন অনুযায়ী তথ্য শেয়ার হতে পারে। কাস্টমার সাপোর্ট কখনো আপনার পাসওয়ার্ড বা একবার ব্যবহারযোগ্য নিরাপত্তা কোড চাইবে না।"],
          ["We use reasonable technical and organisational measures to protect information. No online service can guarantee absolute security, so please keep your account credentials private and use a secure device.", "তথ্য সুরক্ষায় যুক্তিসংগত প্রযুক্তিগত ও সাংগঠনিক ব্যবস্থা নেওয়া হয়। কোনো অনলাইন সেবাই শতভাগ নিরাপত্তার নিশ্চয়তা দিতে পারে না—তাই অ্যাকাউন্টের তথ্য গোপন রাখুন এবং নিরাপদ ডিভাইস ব্যবহার করুন।"],
        ],
      },
      {
        heading: "Your choices and policy updates",
        bnHeading: "আপনার অধিকার ও নীতিমালার পরিবর্তন",
        paragraphs: [
          ["You may contact us to request correction of inaccurate account or delivery information. We may retain transaction records where needed for order servicing, accounting, security or legal compliance. This policy may be updated as the service changes; the latest version will be published on this page.", "অ্যাকাউন্ট বা ডেলিভারির ভুল তথ্য সংশোধনের অনুরোধ করতে পারেন। অর্ডার সেবা, হিসাব, নিরাপত্তা বা আইনি বাধ্যবাধকতার প্রয়োজনে লেনদেনের রেকর্ড সংরক্ষিত থাকতে পারে। সেবার পরিবর্তনের সঙ্গে এই নীতিমালা হালনাগাদ হতে পারে; সর্বশেষ সংস্করণ এই পেজে প্রকাশ করা হবে।"],
        ],
      },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    bnTitle: "শর্তাবলি",
    eyebrow: "TERMS OF USE",
    description: "The basic terms for browsing and placing orders through HajjiCare.",
    bnDescription: "HajjiCare ওয়েবসাইট ব্যবহার ও অর্ডার করার প্রাথমিক শর্তাবলি।",
    updated: "16 December 2026",
    sections: [
      {
        heading: "Using the website",
        bnHeading: "ওয়েবসাইট ব্যবহার",
        paragraphs: [
          ["By accessing HajjiCare, you agree to use the website lawfully and provide accurate information when creating an account, contacting support or placing an order. You must not misuse the website, interfere with its operation or attempt unauthorised access.", "HajjiCare ব্যবহার করার মাধ্যমে আপনি আইনসম্মতভাবে ওয়েবসাইট ব্যবহারে এবং অ্যাকাউন্ট, সাপোর্ট বা অর্ডারের সময় সঠিক তথ্য দিতে সম্মত হচ্ছেন। ওয়েবসাইটের অপব্যবহার, কার্যক্রমে বাধা বা অননুমোদিত প্রবেশের চেষ্টা করা যাবে না।"],
        ],
      },
      {
        heading: "Products, prices and availability",
        bnHeading: "পণ্য, মূল্য ও প্রাপ্যতা",
        paragraphs: [
          ["We aim to keep product descriptions, images, prices and availability accurate. Product appearance may vary slightly from images. An item is not reserved until an order is accepted, and we may contact you if a product or price needs clarification before fulfilment.", "পণ্যের বিবরণ, ছবি, মূল্য ও প্রাপ্যতা সঠিক রাখার চেষ্টা করা হয়। ছবির সঙ্গে পণ্যের চেহারায় সামান্য পার্থক্য থাকতে পারে। অর্ডার গৃহীত না হওয়া পর্যন্ত পণ্য সংরক্ষিত বলে গণ্য হবে না। পণ্য বা মূল্য সম্পর্কে নিশ্চিত হওয়ার প্রয়োজন হলে অর্ডার সম্পন্নের আগে যোগাযোগ করা হতে পারে।"],
        ],
      },
      {
        heading: "Orders and payment",
        bnHeading: "অর্ডার ও পেমেন্ট",
        paragraphs: [
          ["Please review your cart, delivery address, contact number and order total before confirming. Order acceptance and fulfilment may depend on product availability and successful verification of the order details. Available payment methods are the options displayed at checkout.", "অর্ডার নিশ্চিত করার আগে কার্ট, ডেলিভারি ঠিকানা, ফোন নম্বর ও মোট মূল্য যাচাই করুন। পণ্যের প্রাপ্যতা এবং অর্ডারের তথ্য যাচাইয়ের ওপর অর্ডার গ্রহণ ও সম্পন্ন হওয়া নির্ভর করতে পারে। চেকআউটে প্রদর্শিত পেমেন্ট পদ্ধতিগুলোই প্রযোজ্য।"],
        ],
      },
      {
        heading: "Delivery, returns and support",
        bnHeading: "ডেলিভারি, রিটার্ন ও সাপোর্ট",
        paragraphs: [
          ["Delivery charges and available service areas are shown during checkout. Delivery estimates, where provided, are indicative and may change due to operational or external factors. Return and refund requests are reviewed under the Returns & Refunds information published on this website.", "ডেলিভারি চার্জ ও সেবার এলাকা চেকআউটে দেখানো হয়। ডেলিভারির সম্ভাব্য সময় জানানো হলে তা আনুমানিক; পরিচালনাগত বা বাহ্যিক কারণে পরিবর্তন হতে পারে। রিটার্ন ও রিফান্ডের অনুরোধ ওয়েবসাইটে প্রকাশিত Returns & Refunds তথ্য অনুযায়ী পর্যালোচনা করা হবে।"],
        ],
      },
      {
        heading: "Changes and contact",
        bnHeading: "পরিবর্তন ও যোগাযোগ",
        paragraphs: [
          ["We may update website content, product information or these terms as the service evolves. The latest version will be published on this page. If you have a question about these terms or an order, contact HajjiCare through the published support channels.", "সেবার পরিবর্তনের সঙ্গে ওয়েবসাইটের কনটেন্ট, পণ্যের তথ্য বা এই শর্তাবলি হালনাগাদ হতে পারে। সর্বশেষ সংস্করণ এই পেজে প্রকাশ করা হবে। শর্তাবলি বা অর্ডার সম্পর্কে প্রশ্ন থাকলে প্রকাশিত সাপোর্ট চ্যানেলে যোগাযোগ করুন।"],
        ],
      },
    ],
  },
};

function BilingualText({ en, bn }) {
  return (
    <div className="space-y-2">
      <p className="text-sm leading-7 text-neutral-700">{en}</p>
      <p lang="bn" className="text-sm leading-7 text-neutral-500">{bn}</p>
    </div>
  );
}

function StaticPage({ page }) {
  return (
    <main className="store-container py-8 sm:py-12">
      <article className="mx-auto max-w-5xl">
        <header className="rounded-lg border border-neutral-200 bg-neutral-50 px-5 py-8 sm:px-10 sm:py-12">
          <p className="text-xs font-semibold tracking-[0.18em] text-[var(--store-primary)]">{page.eyebrow}</p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-neutral-900 sm:text-4xl">{page.title}</h1>
          <p lang="bn" className="mt-2 text-xl font-semibold text-neutral-700">{page.bnTitle}</p>
          <p className="mt-5 max-w-2xl text-base leading-7 text-neutral-600">{page.description}</p>
          <p lang="bn" className="mt-2 max-w-2xl text-sm leading-7 text-neutral-500">{page.bnDescription}</p>
          {page.updated ? <p className="mt-5 text-xs text-neutral-500">Last updated: {page.updated} · সর্বশেষ হালনাগাদ: ১৬ ডিসেম্বর ২০২৬</p> : null}
        </header>

        {page.faqs ? (
          <section className="mt-8 divide-y divide-neutral-200 rounded-lg border border-neutral-200 bg-white px-5 sm:px-8">
            {page.faqs.map(([question, bnQuestion, answer, bnAnswer], index) => (
              <details key={question} className="group py-5" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-left [&::-webkit-details-marker]:hidden">
                  <span>
                    <span className="block font-semibold text-neutral-900">{question}</span>
                    <span lang="bn" className="mt-1 block text-sm font-medium text-neutral-600">{bnQuestion}</span>
                  </span>
                  <span aria-hidden="true" className="mt-1 text-xl leading-none text-[var(--store-primary)] transition-transform duration-200 ease-out group-open:rotate-45">+</span>
                </summary>
                <div className="mt-4 border-l-2 border-[var(--store-primary)] pl-4 transition-all duration-200 ease-out">
                  <BilingualText en={answer} bn={bnAnswer} />
                </div>
              </details>
            ))}
          </section>
        ) : (
          <div className="mt-8 space-y-6">
            {page.sections.map((section) => (
              <section key={section.heading} className="rounded-lg border border-neutral-200 bg-white p-5 sm:p-8">
                <h2 className="text-xl font-semibold tracking-tight text-neutral-900">{section.heading}</h2>
                <p lang="bn" className="mt-1 text-base font-medium text-neutral-600">{section.bnHeading}</p>
                {section.paragraphs ? (
                  <div className="mt-5 space-y-5">
                    {section.paragraphs.map(([en, bn]) => <BilingualText key={en} en={en} bn={bn} />)}
                  </div>
                ) : null}
                {section.bullets ? (
                  <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                    {section.bullets.map(([title, bnTitle, text, bnText]) => (
                      <li key={title} className="rounded-lg bg-neutral-50 p-4">
                        <h3 className="font-semibold text-neutral-900">{title}</h3>
                        <p lang="bn" className="mt-1 text-sm font-medium text-neutral-600">{bnTitle}</p>
                        <p className="mt-3 text-sm leading-6 text-neutral-600">{text}</p>
                        <p lang="bn" className="mt-1 text-sm leading-6 text-neutral-500">{bnText}</p>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {section.rates ? (
                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    {section.rates.map(([en, bn, amount]) => (
                      <div key={en} className="flex items-center justify-between rounded-lg bg-neutral-50 p-4">
                        <div><p className="font-medium text-neutral-800">{en}</p><p lang="bn" className="text-sm text-neutral-500">{bn}</p></div>
                        <p className="text-xl font-bold text-[var(--store-primary)]">{amount}</p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </section>
            ))}
          </div>
        )}

        {page.cta ? (
          <aside className="mt-8 flex flex-col gap-5 rounded-lg bg-neutral-900 p-6 text-white sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div>
              <h2 className="text-xl font-semibold">{page.cta.title}</h2>
              <p lang="bn" className="mt-1 text-sm text-neutral-300">{page.cta.bnTitle}</p>
              <p className="mt-3 text-sm text-neutral-300">{page.cta.text}</p>
              <p lang="bn" className="mt-1 text-sm text-neutral-400">{page.cta.bnText}</p>
            </div>
            <Link href={page.cta.href} className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:brightness-95">
              {page.cta.label}
            </Link>
          </aside>
        ) : null}
      </article>
    </main>
  );
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const staticPage = staticPages[slug];
  if (staticPage) {
    return {
      title: `${staticPage.title} | HajjiCare`,
      description: staticPage.description,
      alternates: { canonical: `/page/${slug}` },
    };
  }

  await connectDB();
  const page = await StorePage.findOne({ slug, status: "published" }).select("title seo").lean();
  return page
    ? {
        title: page.seo?.title || `${page.title} | HajjiCare`,
        description: page.seo?.description || "HajjiCare information page.",
        alternates: { canonical: `/page/${slug}` },
      }
    : { title: "Page not found | HajjiCare" };
}

export default async function StoreContentPage({ params }) {
  const { slug } = await params;
  const staticPage = staticPages[slug];

  if (staticPage) return <StaticPage page={staticPage} />;

  await connectDB();
  const page = await StorePage.findOne({ slug, status: "published" }).lean();
  if (!page) notFound();

  return (
    <main className="store-container py-8 sm:py-12">
      <article className="mx-auto max-w-3xl">
        <header className="rounded-lg border border-neutral-200 bg-neutral-50 p-6 sm:p-10">
          <h1 className="text-3xl font-bold tracking-tight text-neutral-900">{page.title}</h1>
        </header>
        <div className="mt-8 space-y-5">
          {page.blocks.map((block, index) => block.type === "heading"
            ? <h2 key={index} className="text-xl font-semibold text-neutral-900">{block.content}</h2>
            : block.type === "image"
              ? <Image key={index} src={block.url} alt={block.content || ""} width={1200} height={800} className="h-auto max-w-full rounded-lg" />
              : block.type === "button"
                ? <a key={index} href={block.url} className="inline-flex rounded-lg bg-[var(--store-primary)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:brightness-95">{block.content}</a>
                : <p key={index} className="whitespace-pre-line text-sm leading-7 text-neutral-700">{block.content}</p>)}
        </div>
      </article>
    </main>
  );
}
