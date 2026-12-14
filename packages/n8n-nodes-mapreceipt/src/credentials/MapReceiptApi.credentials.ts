import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  INodeProperties,
} from "n8n-workflow";

export class MapReceiptApi implements ICredentialType {
  name = "mapReceiptApi";
  displayName = "MAPReceipt API";
  documentationUrl = "https://mapreceipt.knovalabs.com/llms.txt";

  properties: INodeProperties[] = [
    {
      displayName: "API Key",
      name: "apiKey",
      type: "string",
      typeOptions: { password: true },
      default: "",
      required: true,
      description: "MAPReceipt Bearer API key (not required when running demo: true operations).",
    },
    {
      displayName: "Base URL",
      name: "baseUrl",
      type: "string",
      default: "https://mapreceipt.knovalabs.com",
      required: true,
      description: "MAPReceipt API base URL.",
    },
  ];

  authenticate: IAuthenticateGeneric = {
    type: "generic",
    properties: {
      headers: {
        Authorization: "=Bearer {{$credentials.apiKey}}",
      },
    },
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: "={{$credentials.baseUrl}}",
      url: "/v1/balance",
      method: "GET",
    },
  };
}
