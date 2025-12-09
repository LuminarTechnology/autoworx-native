/**
 * Twilio API Service
 * Handles all API calls to the Twilio backend
 */

const API_BASE_URL = "https://autoworx.tech/api/twilio/receive";

export interface CallInfo {
  callSid: string;
  from: string;
  to: string;
  status: string;
  direction: "inbound" | "outbound";
}

export interface TwilioToken {
  token: string;
  identity: string;
}

class TwilioApiService {
  /**
   * Get Twilio access token for voice calls
   */
  async getAccessToken(identity: string): Promise<TwilioToken> {
    try {
      const response = await fetch(`${API_BASE_URL}/token`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identity }),
      });

      if (!response.ok) {
        throw new Error(`Failed to get access token: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting access token:", error);
      throw error;
    }
  }

  /**
   * Initiate outgoing call
   */
  async makeOutgoingCall(from: string, to: string): Promise<CallInfo> {
    try {
      const formData = new FormData();
      formData.append("From", `client:${from}`);
      formData.append("To", to);

      const response = await fetch(`${API_BASE_URL}/receive`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Failed to make call: ${response.statusText}`);
      }

      // The response will be TwiML, but we'll extract call info from headers if available
      const callSid = response.headers.get("X-Twilio-CallSid") || "pending";

      return {
        callSid,
        from,
        to,
        status: "initiated",
        direction: "outbound",
      };
    } catch (error) {
      console.error("Error making outgoing call:", error);
      throw error;
    }
  }

  /**
   * Notify server about incoming call (for webhook simulation)
   */
  async notifyIncomingCall(
    from: string,
    to: string,
    callSid: string
  ): Promise<void> {
    try {
      const formData = new FormData();
      formData.append("From", from);
      formData.append("To", to);
      formData.append("CallSid", callSid);

      const response = await fetch(`${API_BASE_URL}/incoming`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(
          `Failed to notify incoming call: ${response.statusText}`
        );
      }
    } catch (error) {
      console.error("Error notifying incoming call:", error);
      throw error;
    }
  }

  /**
   * Get call state/status
   */
  async getCallState(callSid: string): Promise<any> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/call-state?callSid=${callSid}`,
        {
          method: "GET",
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to get call state: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error("Error getting call state:", error);
      throw error;
    }
  }

  /**
   * Get Twilio phone number for the company
   */
  async getPhoneNumber(companyId: string): Promise<string> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/get-phone-number?companyId=${companyId}`,
        {
          method: "GET",
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to get phone number: ${response.statusText}`);
      }

      const data = await response.json();
      return data.phoneNumber;
    } catch (error) {
      console.error("Error getting phone number:", error);
      throw error;
    }
  }
}

export default new TwilioApiService();
