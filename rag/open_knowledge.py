import json
import urllib.request
import urllib.parse
from typing import Dict, Any, Optional

class OpenKnowledgeService:
    """Service to fetch real-world facts and summaries from Open Knowledge APIs (Wikipedia REST API) for general queries."""

    @staticmethod
    def fetch_general_knowledge(query: str) -> Optional[Dict[str, Any]]:
        """Searches Wikipedia REST API for general queries (science, tech, history, general facts)."""
        try:
            cleaned_query = query.strip()
            # 1. Search for top matching article title
            encoded_query = urllib.parse.quote(cleaned_query)
            search_url = f"https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch={encoded_query}&format=json"
            
            req = urllib.request.Request(search_url, headers={"User-Agent": "AiChatEnterpriseApp/1.0"})
            with urllib.request.urlopen(req, timeout=4) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            
            search_results = data.get("query", {}).get("search", [])
            if not search_results:
                return None

            top_title = search_results[0]["title"]
            
            # 2. Fetch page summary for the top title
            encoded_title = urllib.parse.quote(top_title)
            summary_url = f"https://en.wikipedia.org/api/rest_v1/page/summary/{encoded_title}"
            
            req2 = urllib.request.Request(summary_url, headers={"User-Agent": "AiChatEnterpriseApp/1.0"})
            with urllib.request.urlopen(req2, timeout=4) as resp2:
                summary_data = json.loads(resp2.read().decode("utf-8"))

            title = summary_data.get("title", top_title)
            extract = summary_data.get("extract")
            desktop_url = summary_data.get("content_urls", {}).get("desktop", {}).get("page", f"https://en.wikipedia.org/wiki/{encoded_title}")
            
            if extract:
                return {
                    "title": f"Wikipedia: {title}",
                    "content": extract,
                    "url": desktop_url,
                    "source_name": f"Wikipedia ({title})"
                }
        except Exception:
            pass
            
        return None

open_knowledge_service = OpenKnowledgeService()
