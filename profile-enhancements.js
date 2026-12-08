import { auth, updateLearnerProfile, loadLearnerData } from "./firebase.js";

const LANGUAGES = ["English","Hinglish","Hindi","Marathi","Gujarati","Tamil","Telugu","Bengali","Other"];
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let activeForm = null;

async function enhanceProfile() {
  const form = document.getElementById("profile-form");
  if (!form || form.dataset.extended === "true") return;
  form.dataset.extended = "true";
  const profile = await loadLearnerData(auth.currentUser.uid).catch(() => ({}));
  const visibility = form.querySelector('[name="visibility"]');
  if (visibility) visibility.value = profile.visibility || "Private";
  const fields = document.createElement("div");
  fields.innerHTML = `
    <div class="field"><label for="profile-language">Preferred learning video language</label>
      <select id="profile-language" name="language">${LANGUAGES.map(x=>`<option value="${escapeHTML(x)}" ${(profile.language||"English")===x?"selected":""}>${escapeHTML(x)}</option>`).join("")}</select>
      <span class="field-hint">Your lessons and study resources will use this language preference.</span>
    </div>
    <div class="field"><label for="profile-other-language">Other language (if selected)</label><input id="profile-other-language" name="otherLanguage" value="${escapeHTML(profile.otherLanguage||"")}" placeholder="e.g. Kannada, Urdu"></div>
    <div class="field"><label for="profile-english-level">English comfort</label><select id="profile-english-level" name="englishLevel">${["Beginner","Intermediate","Fluent"].map(x=>`<option ${(profile.englishLevel||"Intermediate")===x?"selected":""}>${x}</option>`).join("")}</select></div>
    <div class="field"><label for="profile-qualification">Highest qualification</label><select id="profile-qualification" name="qualification">${["Below 10th","10th","12th","Diploma","Undergraduate","Graduate","Postgraduate","Other"].map(x=>`<option ${(profile.qualification||"")===x?"selected":""}>${x}</option>`).join("")}</select></div>
    <div class="field"><label for="profile-standard">Current class / year</label><input id="profile-standard" name="standard" value="${escapeHTML(profile.standard||"")}" placeholder="e.g. FY BSc, 12th"></div>
    <div class="field"><label for="profile-status">Current status</label><select id="profile-status" name="currentStatus">${["School student","College student","Working","Freelancing","Job seeking","Not currently studying"].map(x=>`<option ${(profile.currentStatus||"")===x?"selected":""}>${x}</option>`).join("")}</select></div>
    <div class="field"><label for="profile-goal">Main learning goal</label><select id="profile-goal" name="goal">${["Get a job","Start freelancing","Improve current skills","Build a portfolio","Grow my business","Explore and discover"].map(x=>`<option ${(profile.goal||"")===x?"selected":""}>${x}</option>`).join("")}</select></div>`;
  visibility?.parentElement?.after(fields);
  activeForm = form;
  form.addEventListener("submit", async event => {
    event.preventDefault();
    event.stopImmediatePropagation();
    const data = Object.fromEntries(new FormData(form).entries());
    const button = form.querySelector('button[type="submit"],button:not([type])');
    if (button) { button.disabled = true; button.textContent = "Saving…"; }
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Please sign in again.");
      await updateLearnerProfile(user.uid, data);
      if (data.name && data.name !== user.displayName) {
        const { updateProfile } = await import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js");
        await updateProfile(user, { displayName: data.name });
      }
      window.location.reload();
    } catch (error) {
      window.toast?.(error.message || "Could not save your profile.");
      if (button) { button.disabled = false; button.textContent = "Save profile"; }
    }
  }, true);
}

const observer = new MutationObserver(() => { document.querySelectorAll(".brand-logo").forEach(img => { if (!img.src.endsWith("/assets/01ca87e1-d4a5-42e8-a016-9655020df959.png")) img.src = "/assets/01ca87e1-d4a5-42e8-a016-9655020df959.png"; });
  if (location.hash === "#profile") enhanceProfile();
});
observer.observe(document.getElementById("app") || document.body, {childList:true,subtree:true});
window.addEventListener("hashchange", () => { activeForm = null; });
