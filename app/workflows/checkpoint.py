import json
import logging
from pathlib import Path
from typing import Any, Dict, Optional

from app.core.config import WORKFLOW_CHECKPOINT_DB
from app.database.db import get_connection

logger = logging.getLogger(__name__)


def get_langgraph_checkpointer(db_path: str = WORKFLOW_CHECKPOINT_DB):
    """Return a LangGraph SqliteSaver if langgraph-checkpoint-sqlite is installed, else None."""
    try:
        from langgraph.checkpoint.sqlite import SqliteSaver
        import sqlite3

        path = Path(db_path)
        path.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(path), check_same_thread=False)
        return SqliteSaver(conn)
    except Exception as exc:
        logger.debug("LangGraph SqliteSaver unavailable (%s); using SQLite state_snapshot.", exc)
        return None


def save_state_snapshot(workflow_id: int, state: Dict[str, Any]) -> None:
    """Persist a JSON-serializable state snapshot into workflow_runs."""
    with get_connection() as conn:
        conn.execute(
            "UPDATE workflow_runs SET state_snapshot = ?, current_step = ? WHERE id = ?",
            (json.dumps(state, default=str), state.get("current_step", ""), workflow_id),
        )
        conn.commit()


def load_state_snapshot(workflow_id: int) -> Optional[Dict[str, Any]]:
    """Load the persisted workflow state snapshot from SQLite."""
    with get_connection() as conn:
        row = conn.execute(
            "SELECT state_snapshot FROM workflow_runs WHERE id = ?",
            (workflow_id,),
        ).fetchone()
    if not row or not row["state_snapshot"]:
        return None
    return json.loads(row["state_snapshot"])
