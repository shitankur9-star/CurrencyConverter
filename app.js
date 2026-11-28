
const BASE_URL =
  "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies";

const FALLBACK_URL =
  "https://latest.currency-api.pages.dev/v1/currencies";

const dropdowns = document.querySelectorAll(".dropdown select");
const btn = document.querySelector("form button");
const fromCurr = document.querySelector(".from select");
const toCurr = document.querySelector(".to select");
const amountInput = document.querySelector(".amount input");
const msg = document.querySelector(".msg");
const swapIcon = document.querySelector(".dropdown i");

let latestRequestId = 0;

// Populate currency dropdowns
for (const select of dropdowns) {
  for (const currCode in countryList) {
    const option = document.createElement("option");

    option.value = currCode;
    option.textContent = currCode;

    if (select.name === "from" && currCode === "USD") {
      option.selected = true;
    } else if (select.name === "to" && currCode === "INR") {
      option.selected = true;
    }

    select.append(option);
  }

  select.addEventListener("change", () => {
    updateFlag(select);
    updateExchangeRate();
  });
}

// Update country flags
function updateFlag(select) {
  const countryCode = countryList[select.value];
  const image = select.parentElement.querySelector("img");

  if (countryCode && image) {
    image.src = `https://flagsapi.com/${countryCode}/flat/64.png`;
    image.alt = `${select.value} flag`;
  }
}

// Fetch exchange rates
async function updateExchangeRate() {
  const requestId = ++latestRequestId;
  const amount = Number(amountInput.value);

  const from = fromCurr.value.toLowerCase();
  const to = toCurr.value.toLowerCase();

  if (
    amountInput.value.trim() === "" ||
    !Number.isFinite(amount) ||
    amount <= 0
  ) {
    msg.textContent = "Please enter an amount greater than 0.";
    return;
  }

  if (from === to) {
    msg.textContent =
      `${amount} ${fromCurr.value} = ${amount} ${toCurr.value}`;
    return;
  }

  btn.disabled = true;
  msg.textContent = "Getting exchange rate...";

  try {
    let response = await fetch(`${BASE_URL}/${from}.json`);

    // Fallback API
    if (!response.ok) {
      response = await fetch(`${FALLBACK_URL}/${from}.json`);
    }

    if (!response.ok) {
      throw new Error("Exchange rate request failed");
    }

    const data = await response.json();

    // Get exchange rate
    const rate = data?.[from]?.[to];

    if (typeof rate !== "number" || !Number.isFinite(rate)) {
      throw new Error("Exchange rate not found");
    }

    // Ignore old API responses
    if (requestId !== latestRequestId) return;

    // Convert complete amount
    const convertedAmount = amount * rate;

    const formattedAmount = new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 6
    }).format(convertedAmount);

    msg.textContent =
      `${amount} ${fromCurr.value} = ${formattedAmount} ${toCurr.value}`;

  } catch (error) {
    if (requestId === latestRequestId) {
      console.error("Currency conversion error:", error);

      msg.textContent =
        "Could not get the exchange rate. Please try again.";
    }
  } finally {
    if (requestId === latestRequestId) {
      btn.disabled = false;
    }
  }
}

// Button click event
btn.addEventListener("click", (event) => {
  event.preventDefault();
  updateExchangeRate();
});

// Swap currencies
if (swapIcon) {
  swapIcon.style.cursor = "pointer";

  swapIcon.addEventListener("click", () => {
    const previousFrom = fromCurr.value;

    fromCurr.value = toCurr.value;
    toCurr.value = previousFrom;

    updateFlag(fromCurr);
    updateFlag(toCurr);

    updateExchangeRate();
  });
}

// Initial conversion
window.addEventListener("load", () => {
  updateFlag(fromCurr);
  updateFlag(toCurr);

  updateExchangeRate();
});
