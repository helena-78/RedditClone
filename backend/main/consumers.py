# backend/main/consumers.py

import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from .models import Post  # Assuming you have a Post model

class ChatConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        """
        Called when a WebSocket connection is opened.
        Uses room_name from the URL (e.g., /ws/posts/).
        """
        self.room_name = self.scope['url_route']['kwargs']['room_name']
        self.room_group_name = f'post_{self.room_name}'

        # Join the group
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )

        await self.accept()
        print(f"WebSocket connected: {self.channel_name} joined {self.room_group_name}")

    async def disconnect(self, close_code):
        """
        Called when the WebSocket closes.
        """
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )
        print(f"WebSocket disconnected: {self.channel_name} left {self.room_group_name}")

    # Receive a message from WebSocket
    async def receive(self, text_data):
        """
        Optionally handle messages sent by the client (not strictly needed
        if all actions come from the backend API).
        """
        try:
            data = json.loads(text_data)
            event_type = data.get("type")

            # Example: allow client to send a message to broadcast to all
            if event_type == "new_post":
                await self.broadcast_new_post(data.get("post"))
        except Exception as e:
            print("Error in receive:", e)

    # ===== Backend helper methods =====

    async def broadcast_new_post(self, post_data):
        """
        Broadcast a new post to the group
        """
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "post_event",  # maps to post_event method below
                "event": "new_post",
                "post": post_data,
            }
        )

    async def broadcast_post_update(self, post_data):
        """
        Broadcast updated post info (likes/dislikes/privacy)
        """
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "post_event",
                "event": "post_update",
                "post": post_data,
            }
        )

    async def broadcast_post_delete(self, post_id):
        """
        Broadcast post deletion
        """
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                "type": "post_event",
                "event": "post_delete",
                "post_id": post_id,
            }
        )

    # ===== Handlers for messages sent to the group =====

    async def post_event(self, event):
        """
        Called by group_send, sends JSON to WebSocket clients.
        Matches frontend wsService.on('event_name', ...)
        """
        message = {
            "type": event["event"],  # e.g., 'new_post', 'post_update', 'post_delete'
        }

        # Add post data if present
        if "post" in event:
            message["post"] = event["post"]
        if "post_id" in event:
            message["post_id"] = event["post_id"]

        await self.send(text_data=json.dumps(message))
