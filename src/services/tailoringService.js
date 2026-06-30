import { tailoringApi } from "./tailoring/tailoringApi";

const LAYOUT = "APPOINTMENT";

function formatDateForFM(isoDate) {
 
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-");
  return `${m}/${d}/${y}`;
}

function to24Hour(timeStr) {
  // "6:00 PM" -> "18:00:00"
  if (!timeStr) return "";
  const [time, modifier] = timeStr.split(" ");
  let [hours, minutes] = time.split(":").map(Number);
  if (modifier === "PM" && hours !== 12) hours += 12;
  if (modifier === "AM" && hours === 12) hours = 0;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:00`;
}

function toFmFields(formData) {
  return {
    customerName: formData.customerName,
    customerPhone: formData.phone,
    note: formData.note || "",
    startDate: formatDateForFM(formData.appointmentDate),
    startTime: to24Hour(formData.appointmentTime),
    serviceType: formData.serviceType,
  
  };
}

export const tailoringService = {
  /**
   * Creates a new appointment record.
   * @param {object} formData - { customerName, phone, appointmentDate, appointmentTime, serviceType, note }
   * @returns {Promise<{recordId: string, modId: string}>}
   */
  async create(formData) {
    const result = await tailoringApi.fmRequest(`/layouts/${LAYOUT}/records`, {
      method: "POST",
      body: { fieldData: toFmFields(formData) },
    });
    return result.response;
  },

  /**
   * Fetches appointments for a given date (MM/DD/YYYY or YYYY-MM-DD accepted).
   */
  async findByDate(isoOrFmDate) {
    const fmDate = isoOrFmDate.includes("-")
      ? formatDateForFM(isoOrFmDate)
      : isoOrFmDate;

    const result = await tailoringApi.fmRequest(`/layouts/${LAYOUT}/_find`, {
      method: "POST",
      body: { query: [{ startDate: `==${fmDate}` }] },
    });
    return result.response.data; // [] if none found (401 normalized upstream)
  },

  /**
   * Updates an existing appointment by FileMaker recordId.
   */
  async update(recordId, formData) {
    const result = await tailoringApi.fmRequest(
      `/layouts/${LAYOUT}/records/${recordId}`,
      {
        method: "PATCH",
        body: { fieldData: toFmFields(formData) },
      }
    );
    return result.response;
  },

  async delete(recordId) {
    await tailoringApi.fmRequest(`/layouts/${LAYOUT}/records/${recordId}`, {
      method: "DELETE",
    });
  },
};