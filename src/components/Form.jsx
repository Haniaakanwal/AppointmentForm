import React, { useState } from "react";
import { tailoringService } from "../services/tailoringService";

const Form = () => {
  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    appointmentDate: "",
    appointmentTime: "",
    serviceType: "",
    note: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "phone") {
      const digitsOnly = value.replace(/[^0-9]/g, "").slice(0, 11);
      setFormData((prev) => ({ ...prev, phone: digitsOnly }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  async function handleSubmit(e) {
    e.preventDefault();

    if (!/^0[0-9]{10}$/.test(formData.phone)) {
      setError("Please enter a valid 11-digit phone number starting with 0.");
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess(false);

    try {
      await tailoringService.create(formData);
      setSuccess(true);
      setFormData({
        customerName: "",
        phone: "",
        appointmentDate: "",
        appointmentTime: "",
        serviceType: "",
        note: "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex items-center justify-center flex-col min-h-screen bg-gray-50 py-10">
      <img src="/Logo.png" alt="" className="h-35 w-fit mb-4" />
      <h1 className="text-3xl font-bold text-center text-[#b11e1e] mb-6 ">
        Book Your Appointment
      </h1>

      {error && (
        <div className="w-full max-w-md mb-4 text-red-700 text-sm bg-red-50 border border-red-200 p-2 rounded">
          {error}
        </div>
      )}
      {success && (
        <div className="w-full max-w-md mb-4 text-green-700 text-sm bg-green-50 border border-green-200 p-2 rounded">
          Appointment booked successfully!
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="flex flex-col w-full max-w-md bg-white border border-gray-300 py-6 px-6 rounded-md shadow-sm mb-10"
      >
        <label className="text-sm font-medium opacity-70 pb-2">
          Customer Name <span className="text-red-700 text-lg">*</span>
        </label>
        <input
          type="text"
          name="customerName"
          value={formData.customerName}
          onChange={handleChange}
          placeholder="Enter Full Name"
          required
          className="border border-gray-300 p-2 rounded-md text-sm outline-none mb-5 "
        />

        <label className="text-sm font-medium opacity-70 pb-2">
          Phone Number <span className="text-red-700 text-lg">*</span>
        </label>
        <input
          type="tel"
          name="phone"
          value={formData.phone}
          onChange={handleChange}
          placeholder="03XXXXXXXXX"
          required
          pattern="^0[0-9]{10}$"
          title="Enter an 11-digit number starting with 0 (e.g. 03001234567)"
          maxLength={11}
          className="border border-gray-300 p-2 rounded-md text-sm outline-none mb-1 "
        />
        {formData.phone && !/^0[0-9]{10}$/.test(formData.phone) && (
          <p className="text-red-600 text-xs mb-4">
            Enter a valid 11-digit number starting with 0 (e.g. 03001234567)
          </p>
        )}
        {(!formData.phone || /^0[0-9]{10}$/.test(formData.phone)) && (
          <div className="mb-5" />
        )}

        <label className="text-sm font-medium opacity-70 pb-2">
          Appointment Date <span className="text-red-700 text-lg">*</span>
        </label>
        <input
          type="date"
          name="appointmentDate"
          value={formData.appointmentDate}
          onChange={handleChange}
          required
          className="border border-gray-300 p-2 rounded-md text-sm outline-none mb-5 "
        />

        <label className="text-sm font-medium opacity-70 pb-2">
          Appointment Time <span className="text-red-700 text-lg">*</span>
        </label>
        <select
          name="appointmentTime"
          value={formData.appointmentTime}
          onChange={handleChange}
          required
          className="border border-gray-300 p-2 rounded-md text-sm outline-none mb-5 bg-white "
        >
          <option value="">Select available time</option>
          <option value="10:00 AM">10:00 AM</option>
          <option value="11:00 AM">11:00 AM</option>
          <option value="12:00 PM">12:00 PM</option>
          <option value="1:00 PM">1:00 PM</option>
          <option value="4:00 PM">4:00 PM</option>
          <option value="5:00 PM">5:00 PM</option>
          <option value="6:00 PM">6:00 PM</option>
          <option value="7:00 PM">7:00 PM</option>
          <option value="8:00 PM">8:00 PM</option>
          <option value="9:00 PM">9:00 PM</option>
          <option value="10:00 PM">10:00 PM</option>
        </select>

        <label className="text-sm font-medium opacity-70 pb-2">
          Service Type <span className="text-red-700 text-lg">*</span>
        </label>
        <select
          name="serviceType"
          value={formData.serviceType}
          onChange={handleChange}
          required
          className="border border-gray-300 p-2 rounded-md text-sm outline-none mb-5 bg-white "
        >
          <option value="">Select service type</option>
          <option value="Stitching">Stitching</option>
          <option value="Alteration">Alteration</option>
          <option value="Design">Design</option>
        </select>

        <label className="text-sm font-medium opacity-70 pb-2">
          Note ( no of pieces )
        </label>
        <textarea
          name="note"
          value={formData.note}
          onChange={handleChange}
          placeholder="Additional instructions (optional)"
          className="border border-gray-300 p-2 rounded-md text-sm outline-none mb-6  resize-y"
        />

        <button
          type="submit"
          disabled={submitting}
          className="bg-[#b11e1e] hover:bg-[#901818] text-white font-semibold py-2 rounded transition-colors duration-150 disabled:opacity-60"
        >
          {submitting ? "Booking..." : "Submit"}
        </button>
      </form>
    </div>
  );
};

export default Form;