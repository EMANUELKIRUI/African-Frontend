import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

type StkPushInput = {
  phone: string;
  amount: number;
  accountReference: string;
  transactionDescription: string;
};

@Injectable()
export class DarajaService {
  constructor(private readonly config: ConfigService) {}

  async stkPush(input: StkPushInput) {
    if (!this.isConfigured()) {
      return {
        MerchantRequestID: `mock-merchant-${Date.now()}`,
        CheckoutRequestID: `mock-checkout-${Date.now()}`,
        ResponseCode: "0",
        ResponseDescription: "Mock STK push accepted. Configure Daraja credentials for live requests.",
        CustomerMessage: "STK push accepted."
      };
    }

    const token = await this.getAccessToken();
    const shortcode = this.config.get<string>("MPESA_SHORTCODE");
    const passkey = this.config.get<string>("MPESA_PASSKEY");
    const timestamp = this.timestamp();
    const password = Buffer.from(`${shortcode}${passkey}${timestamp}`).toString("base64");

    const response = await fetch(`${this.baseUrl()}/mpesa/stkpush/v1/processrequest`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        BusinessShortCode: shortcode,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: Math.round(input.amount),
        PartyA: this.toLocalMsisdn(input.phone),
        PartyB: shortcode,
        PhoneNumber: this.toLocalMsisdn(input.phone),
        CallBackURL: this.config.get<string>("MPESA_CALLBACK_URL"),
        AccountReference: input.accountReference,
        TransactionDesc: input.transactionDescription
      })
    });

    if (!response.ok) {
      throw new ServiceUnavailableException("M-PESA STK push request failed.");
    }

    return response.json();
  }

  private async getAccessToken() {
    const key = this.config.get<string>("MPESA_CONSUMER_KEY");
    const secret = this.config.get<string>("MPESA_CONSUMER_SECRET");
    const credentials = Buffer.from(`${key}:${secret}`).toString("base64");
    const response = await fetch(`${this.baseUrl()}/oauth/v1/generate?grant_type=client_credentials`, {
      headers: { Authorization: `Basic ${credentials}` }
    });

    if (!response.ok) {
      throw new ServiceUnavailableException("Unable to authenticate with M-PESA Daraja.");
    }

    const body = (await response.json()) as { access_token: string };
    return body.access_token;
  }

  private isConfigured() {
    const key = this.config.get<string>("MPESA_CONSUMER_KEY", "");
    const secret = this.config.get<string>("MPESA_CONSUMER_SECRET", "");
    const passkey = this.config.get<string>("MPESA_PASSKEY", "");
    return [key, secret, passkey].every((value) => value && !value.startsWith("replace-with"));
  }

  private baseUrl() {
    return this.config.get<string>("MPESA_ENV") === "production"
      ? "https://api.safaricom.co.ke"
      : "https://sandbox.safaricom.co.ke";
  }

  private timestamp() {
    const now = new Date();
    const pad = (value: number) => value.toString().padStart(2, "0");
    return `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(
      now.getHours()
    )}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  }

  private toLocalMsisdn(phone: string) {
    return phone.replace(/^\+/, "").replace(/^0/, "254");
  }
}
