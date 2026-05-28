-- Create conversations table
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(255) NOT NULL,
    title VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ended_at TIMESTAMP WITH TIME ZONE,
    total_duration_ms INTEGER DEFAULT 0,
    total_cost DECIMAL(10, 6) DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    message_count INTEGER DEFAULT 0
);

-- Create index on user_id for faster queries
CREATE INDEX idx_conversations_user_id ON conversations(user_id);
CREATE INDEX idx_conversations_created_at ON conversations(created_at DESC);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    model VARCHAR(100) NOT NULL,
    input_tokens INTEGER DEFAULT 0,
    output_tokens INTEGER DEFAULT 0,
    total_tokens INTEGER DEFAULT 0,
    response_time_ms INTEGER DEFAULT 0,
    time_to_first_token_ms INTEGER,
    tokens_per_second DECIMAL(10, 2),
    cost DECIMAL(10, 6) DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB
);

-- Create indexes for messages
CREATE INDEX idx_messages_conversation_id ON messages(conversation_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_messages_model ON messages(model);

-- Create model_pricing table
CREATE TABLE IF NOT EXISTS model_pricing (
    id SERIAL PRIMARY KEY,
    model_name VARCHAR(100) UNIQUE NOT NULL,
    input_token_price DECIMAL(10, 8) NOT NULL,
    output_token_price DECIMAL(10, 8) NOT NULL,
    effective_from TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    effective_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on model_name
CREATE INDEX idx_model_pricing_model_name ON model_pricing(model_name);

-- Insert default pricing data (as of 2026)
INSERT INTO model_pricing (model_name, input_token_price, output_token_price) VALUES
    ('gpt-4', 0.00003, 0.00006),
    ('gpt-3.5-turbo', 0.0000015, 0.000002),
    ('claude-3-opus', 0.000015, 0.000075),
    ('claude-3-sonnet', 0.000003, 0.000015),
    ('claude-3-haiku', 0.00000025, 0.00000125)
ON CONFLICT (model_name) DO NOTHING;

-- Create function to update conversation aggregates
CREATE OR REPLACE FUNCTION update_conversation_aggregates()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE conversations
    SET 
        total_tokens = (
            SELECT COALESCE(SUM(total_tokens), 0)
            FROM messages
            WHERE conversation_id = NEW.conversation_id
        ),
        total_cost = (
            SELECT COALESCE(SUM(cost), 0)
            FROM messages
            WHERE conversation_id = NEW.conversation_id
        ),
        message_count = (
            SELECT COUNT(*)
            FROM messages
            WHERE conversation_id = NEW.conversation_id
        ),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = NEW.conversation_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update conversation aggregates
CREATE TRIGGER trigger_update_conversation_aggregates
AFTER INSERT OR UPDATE OR DELETE ON messages
FOR EACH ROW
EXECUTE FUNCTION update_conversation_aggregates();

-- Create users table (optional for MVP)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(100) UNIQUE,
    email VARCHAR(255) UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_active TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create index on username and email
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);

-- Made with Bob
