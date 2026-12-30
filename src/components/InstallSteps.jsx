import { useContext } from "react";
import { LanguageContext } from "@/lib/language";

const listClass = "space-y-2 pl-5 marker:font-semibold marker:text-primary";

export function IosSteps() {
  if (useContext(LanguageContext) === "bn") {
    return (
      <ol className={`list-[bengali] ${listClass}`}>
        <li><strong>Safari</strong>-তে Tuday খুলুন।</li>
        <li><strong>Share</strong> আইকনে ট্যাপ করুন (চারকোনা ঘর থেকে ওপরের দিকে তির)। না দেখলে আগে <strong>•••</strong> চাপুন।</li>
        <li>নিচে নেমে <strong>Add to Home Screen</strong> বেছে নিন।</li>
        <li><strong>Open as Web App</strong> দেখালে চালু করুন, তারপর <strong>Add</strong> চাপুন।</li>
      </ol>
    );
  }
  return (
    <ol className={`list-decimal ${listClass}`}>
      <li>Open Tuday in <strong>Safari</strong>.</li>
      <li>Tap <strong>Share</strong> (the square with an arrow pointing up). If you don’t see it, tap <strong>•••</strong> first.</li>
      <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
      <li>Turn on <strong>Open as Web App</strong> if shown, then tap <strong>Add</strong>.</li>
    </ol>
  );
}

export function AndroidSteps() {
  if (useContext(LanguageContext) === "bn") {
    return (
      <ol className={`list-[bengali] ${listClass}`}>
        <li><strong>Chrome</strong>-এ Tuday খুলুন।</li>
        <li>ওপরে ডান কোণের <strong>তিন ডট মেনুতে</strong> ট্যাপ করুন।</li>
        <li><strong>Add to Home screen</strong> বা <strong>Install app</strong> বেছে নিয়ে নিশ্চিত করুন।</li>
      </ol>
    );
  }
  return (
    <ol className={`list-decimal ${listClass}`}>
      <li>Open Tuday in <strong>Chrome</strong>.</li>
      <li>Tap the <strong>three-dot menu</strong> in the top-right corner.</li>
      <li>Choose <strong>Add to Home screen</strong> or <strong>Install app</strong>, then confirm.</li>
    </ol>
  );
}
