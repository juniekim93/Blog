(function () {
  function showError(container, message) {
    let box = container.querySelector(".like-error");

    if (!box) {
      box = document.createElement("div");
      box.className = "like-error text-red-600 text-sm mt-1";
      container.appendChild(box);
    }

    box.textContent = message;
    setTimeout(() => box.remove(), 4000);
  }

  async function updateLikeCounter(counter) {
    const postId = counter.dataset.postId;
    if (!postId) return;

    try {
      const response = await fetch(`/api/posts/${postId}?_=${Date.now()}`, {
        headers: { "Cache-Control": "no-cache" },
      });

      if (!response.ok) return;

      const data = await response.json();
      if (data && typeof data.likes !== "undefined") {
        counter.textContent = String(data.likes);
      }
    } catch (e) {
      console.error("Like refresh failed:", postId);
    }
  }

  function refreshLikeCounts() {
    const counters = document.querySelectorAll(".likes-count");
    counters.forEach(updateLikeCounter);
  }

  function bindLikeButton(btn) {
    if (btn.dataset.likeBound) return;
    btn.dataset.likeBound = "true";

    btn.addEventListener("click", async () => {
      const postId = btn.dataset.postId;
      if (!postId || btn.disabled) return;

      const originalLabel = btn.textContent;
      btn.disabled = true;
      btn.textContent = "Liking...";

      const wrapper = btn.closest("[data-post-container]") || btn.parentElement;
      const counter = document.querySelector(
        `.likes-count[data-post-id="${postId}"]`,
      );

      try {
        const res = await fetch(`/api/posts/${postId}/like`, {
          method: "POST",
        });

        if (!res.ok) {
          showError(wrapper, `Failed to like post (${res.status})`);
        } else {
          const result = await res.json();
          if (counter && typeof result.likes !== "undefined") {
            counter.textContent = String(result.likes);
          }
        }
      } catch {
        showError(wrapper, "Network error, try again");
      } finally {
        btn.disabled = false;
        btn.textContent = originalLabel;
      }
    });
  }

  function initLikeButtons() {
    document.querySelectorAll(".like-btn").forEach(bindLikeButton);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLikeButtons);
  } else {
    initLikeButtons();
  }

  window.addEventListener("pageshow", (e) => {
    initLikeButtons();
    refreshLikeCounts();
  });
})();
