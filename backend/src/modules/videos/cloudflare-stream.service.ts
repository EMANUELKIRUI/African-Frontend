import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class CloudflareStreamService {
  constructor(private readonly config: ConfigService) {}

  getPlaybackUrls(streamUid?: string | null) {
    if (!streamUid) return null;

    const baseUrl = `https://customer-${this.config.get<string>("CLOUDFLARE_STREAM_CUSTOMER_SUBDOMAIN", "<account-hash>")}.cloudflarestream.com/${streamUid}`;
    return {
      hls: `${baseUrl}/manifest/video.m3u8`,
      dash: `${baseUrl}/manifest/video.mpd`,
      thumbnail: `${baseUrl}/thumbnails/thumbnail.jpg`
    };
  }

  async createDirectUpload(maxDurationSeconds = 120) {
    const accountId = this.config.get<string>("CLOUDFLARE_STREAM_ACCOUNT_ID");
    const token = this.config.get<string>("CLOUDFLARE_STREAM_TOKEN");

    if (!accountId || !token || token.startsWith("replace-with")) {
      throw new ServiceUnavailableException("Cloudflare Stream credentials are not configured.");
    }

    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/stream/direct_upload`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          maxDurationSeconds,
          requireSignedURLs: false,
          allowedOrigins: []
        })
      }
    );

    if (!response.ok) {
      throw new ServiceUnavailableException("Unable to create Cloudflare Stream upload URL.");
    }

    return response.json();
  }
}
