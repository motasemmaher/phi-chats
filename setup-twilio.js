const { Twilio } = require('twilio');
require('dotenv').config();

async function setupTwilioService() {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;

  if (!accountSid || !authToken) {
    console.error('❌ TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN must be set in .env file');
    process.exit(1);
  }

  const client = new Twilio(accountSid, authToken);

  try {
    console.log('🔧 Setting up Twilio Conversations Service...');
    
    // Create a new conversation service
    const service = await client.conversations.v1.services.create({
      friendlyName: 'Phi Chats Service'
    });

    console.log('✅ Successfully created Twilio Conversations Service!');
    console.log(`📋 Service SID: ${service.sid}`);
    console.log(`📝 Add this line to your .env file:`);
    console.log(`TWILIO_CONVERSATIONS_SERVICE_SID=${service.sid}`);
    
    return service.sid;
  } catch (error) {
    console.error('❌ Failed to create Twilio service:', error.message);
    
    // Try to list existing services in case one already exists
    try {
      console.log('🔍 Checking for existing services...');
      const services = await client.conversations.v1.services.list({ limit: 10 });
      
      if (services.length > 0) {
        console.log('📋 Found existing Twilio Conversation Services:');
        services.forEach(service => {
          console.log(`  - ${service.friendlyName}: ${service.sid}`);
        });
        console.log('💡 You can use any of these service SIDs in your .env file');
      } else {
        console.log('ℹ️  No existing conversation services found');
      }
    } catch (listError) {
      console.error('❌ Failed to list services:', listError.message);
    }
    
    process.exit(1);
  }
}

setupTwilioService(); 