import React, { useState } from "react";
import { useParams } from "react-router-dom";

export default function PlanCheckout() {
  const { planId } = useParams();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [voucherInfo, setVoucherInfo] = useState(null);
  const [error, setError] = useState("");

  const plans = [
    { id: 1, price: 5, duration: "1 Hour", devices: "1 Device" },
    { id: 2, price: 25, duration: "12 Hours", devices: "1 Device" },
    { id: 3, price: 40, duration: "24 Hours", devices: "1 Device" },
    { id: 4, price: 50, duration: "24 Hours", devices: "2 Devices" },
    { id: 5, price: 250, duration: "1 Week", devices: "1 Device" },
    { id: 6, price: 450, duration: "2 Weeks", devices: "1 Device" },
    { id: 7, price: 700, duration: "1 Month", devices: "1 Device" },
    { id: 8, price: 1000, duration: "1 Month", devices: "2 Devices" },
    { id: 9, price: 1500, duration: "1 Month", devices: "3 Devices" },
  ];

  const selectedPlan = plans.find((p) => p.id === Number(planId));

  const handlePayNow = async () => {
    if (!phoneNumber) {
      alert("Please enter your phone number.");
      return;
    }

    try {
      setError("");
      setVoucherInfo(null);

      const response = await fetch("http://127.0.0.1:5000/api/create_voucher", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          phone_no: phoneNumber,
          duration: selectedPlan?.duration,
          devices: selectedPlan?.devices,
        }),
      });

      const data = await response.json();

      if (data.status === "success") {
        setVoucherInfo(data);
      } else {
        setError(data.message);
      }
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 p-6">
      <h1 className="text-3xl font-bold text-blue-600 mb-6 text-center">
        Pay with Your Phone
      </h1>

      <div className="bg-white shadow-md rounded-lg p-6 w-full max-w-md text-center">
        <p className="mb-4">
          Enter your Phone No to confirm payment of Ksh {selectedPlan?.price}
        </p>

        <label
          htmlFor="phoneNumber"
          className="block text-left mb-1 font-semibold"
        >
          Enter Your Phone Number:
        </label>
        <input
          type="text"
          id="phoneNumber"
          placeholder="e.g. 07XXXXXXXX"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          className="w-full border border-gray-300 rounded px-4 py-2 mb-4"
        />

        <button
          onClick={handlePayNow}
          className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700"
        >
          Pay Now
        </button>

        <p className="mt-4 text-sm text-gray-700">
          The voucher will be valid for {selectedPlan?.duration} and supports{" "}
          {selectedPlan?.devices}
        </p>
      </div>

      {voucherInfo && (
        <div className="mt-6 bg-green-100 p-4 rounded shadow w-full max-w-md text-center">
          <h2 className="text-xl font-bold mb-2">Voucher Created!</h2>
          <p><strong>Voucher:</strong> {voucherInfo.voucher}</p>
          <p><strong>Valid From:</strong> {voucherInfo.start_time}</p>
          <p><strong>Valid Until:</strong> {voucherInfo.end_time}</p>
        </div>
      )}

      {error && (
        <div className="mt-6 bg-red-100 p-4 rounded shadow w-full max-w-md text-red-600 text-center">
          {error}
        </div>
      )}
    </div>
  );
}
