export interface AppConfig {
  mode: 'local' | 'aws';
  port: number;
  corsOrigin: string;
  localJwtSecret: string;
  awsRegion: string;
  dynamoTableName: string;
  s3Bucket: string;
  cognitoUserPoolId: string;
  cognitoClientId: string;
  bedrockModelId: string;
  bedrockGuardrailId: string;
  bedrockGuardrailVersion: string;
  locationPlaceIndex: string;
  locationRouteCalculator: string;
  eventBridgeRoleArn: string;
  reminderLambdaArn: string;
  vapidPublicKey: string;
  vapidPrivateKey: string;
  vapidSubject: string;
}

export function getConfig(): AppConfig {
  const mode = process.env.FESTISYNC_MODE === 'aws' ? 'aws' : 'local';
  return {
    mode,
    port: Number(process.env.PORT || 4000),
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',
    localJwtSecret: process.env.LOCAL_JWT_SECRET || 'festisync-local-dev-secret-change-in-prod',
    awsRegion: process.env.AWS_REGION || 'us-east-1',
    dynamoTableName: process.env.DYNAMODB_TABLE_NAME || 'festisync-main',
    s3Bucket: process.env.S3_INVITATIONS_BUCKET || 'festisync-invitations-private',
    cognitoUserPoolId: process.env.COGNITO_USER_POOL_ID || '',
    cognitoClientId: process.env.COGNITO_CLIENT_ID || '',
    bedrockModelId: process.env.BEDROCK_MODEL_ID || 'anthropic.claude-3-5-sonnet-20241022-v2:0',
    bedrockGuardrailId: process.env.BEDROCK_GUARDRAIL_ID || '',
    bedrockGuardrailVersion: process.env.BEDROCK_GUARDRAIL_VERSION || 'DRAFT',
    locationPlaceIndex: process.env.LOCATION_PLACE_INDEX || 'festisync-places',
    locationRouteCalculator: process.env.LOCATION_ROUTE_CALCULATOR || 'festisync-routes',
    eventBridgeRoleArn: process.env.EVENTBRIDGE_SCHEDULER_ROLE_ARN || '',
    reminderLambdaArn: process.env.REMINDER_LAMBDA_ARN || '',
    vapidPublicKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY || '',
    vapidPrivateKey: process.env.VAPID_PRIVATE_KEY || '',
    vapidSubject: process.env.VAPID_SUBJECT || 'mailto:notifications@festisync.app',
  };
}
