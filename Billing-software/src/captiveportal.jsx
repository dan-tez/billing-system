import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function CaptivePortal() {
  const navigate = useNavigate();

  const [voucher, setVoucher] = useState("");
  const [message, setMessage] = useState("");

  const plans = [
    { id: 1, price: "5 BOB", duration: "1 Hour", devices: "1 Device" },
    { id: 2, price: "25 BOB", duration: "12 Hours", devices: "1 Device" },
    { id: 3, price: "40 BOB", duration: "24 Hours", devices: "1 Device" },
    { id: 4, price: "50 BOB", duration: "24 Hours", devices: "2 Devices" },
    { id: 5, price: "250 BOB", duration: "1 Week", devices: "1 Device" },
    { id: 6, price: "450 BOB", duration: "2 Weeks", devices: "1 Device" },
    { id: 7, price: "700 BOB", duration: "1 Month", devices: "1 Device" },
    { id: 8, price: "1000 BOB", duration: "1 Month", devices: "2 Devices" },
    { id: 9, price: "1500 BOB", duration: "1 Month", devices: "3 Devices" },
  ];

  const handleSubscribe = (planId) => {
    navigate(`/checkout/${planId}`);
  };

  const handleVoucherSubmit = async () => {
    if (!voucher.trim()) {
      setMessage("Please enter a voucher code.");
      return;
    }

    try {
      const res = await fetch("http://127.0.0.1:5000/api/validate_voucher", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ voucher: voucher.trim() }),
      });

      const data = await res.json();

      if (data.status === "success") {
        setMessage("Voucher is valid. Logging you in...");

        // ✅ Submit hidden form to MikroTik Hotspot login endpoint
        const form = document.createElement("form");
        form.method = "POST";
        form.action = "/login"; // MikroTik captive portal login handler

        const usernameInput = document.createElement("input");
        usernameInput.type = "hidden";
        usernameInput.name = "username";
        usernameInput.value = voucher.trim();

        const passwordInput = document.createElement("input");
        passwordInput.type = "hidden";
        passwordInput.name = "password";
        passwordInput.value = voucher.trim();

        form.appendChild(usernameInput);
        form.appendChild(passwordInput);

        document.body.appendChild(form);
        form.submit();
      } else {
        setMessage(`Invalid voucher: ${data.message || "Please try again."}`);
      }
    } catch (err) {
      console.error(err);
      setMessage("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-blue-600 mb-6 text-center">
        Welcome to Our WiFi!
      </h1>

      <div className="bg-white shadow-md rounded-lg p-6 mb-10 w-full max-w-md">
        <label htmlFor="voucher" className="block text-lg mb-2">
          Enter Voucher Number:
        </label>
        <input
          type="text"
          id="voucher"
          placeholder="e.g., ABC123456"
          value={voucher}
          onChange={(e) => setVoucher(e.target.value)}
          className="w-full border border-gray-300 rounded px-4 py-2 mb-4"
        />
        <button
          onClick={handleVoucherSubmit}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Submit
        </button>

        {message && (
          <p className="mt-4 text-center text-red-600">{message}</p>
        )}
      </div>

      <h2 className="text-xl font-semibold mb-4 text-center">
        If you don't have a voucher, select one of our subscription plans
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full max-w-5xl">
        {plans.map((plan) => (
          <div
            key={plan.id}
            className="bg-white shadow-md rounded-lg p-4 text-center"
          >
            <h3 className="text-xl font-bold mb-2">{plan.price}</h3>
            <p>{plan.duration}</p>
            <p>{plan.devices}</p>
            <button
              onClick={() => handleSubscribe(plan.id)}
              className="mt-4 bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700"
            >
              Subscribe
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
