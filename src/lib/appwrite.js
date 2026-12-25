import { Account, Client } from 'appwrite';

export const APPWRITE_PROJECT_ID = '6b2dee2f00290d875707';
export const APPWRITE_PROJECT_NAME = 'villageseva';
export const APPWRITE_ENDPOINT = 'https://sgp.cloud.appwrite.io/v1';

export const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID);

export const account = new Account(client);
