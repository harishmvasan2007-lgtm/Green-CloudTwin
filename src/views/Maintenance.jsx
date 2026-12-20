import React, { useState } from 'react';
import { 
  Wrench, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertTriangle,
  ClipboardList,
  User,
  ShieldCheck
} from 'lucide-react';
import './Maintenance.css';

export default function Maintenance({ 
  maintenanceTickets, 
  zones, 
  addMaintenanceTicket, 
  updateTicketStatus 
}) {
  const [formZone, setFormZone] = useState(zones[0]?.name || '');
  const [formIssue, setFormIssue] = useState('');
  const [formPriority, setFormPriority] = useState('medium');
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formIssue.trim()) return;

    addMaintenanceTicket({
      zone: formZone,
      issue: formIssue,
      priority: formPriority
    });

    setFormIssue('');
    setFormPriority('medium');
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'high':
        return <span className="badge badge-critical">High</span>;
      case 'medium':
        return <span className="badge badge-warning">Medium</span>;
      default:
        return <span className="badge badge-normal">Low</span>;
    }
  };

  return (
    <div className="maintenance-view animated-fade-in">
      
      {/* Toast Alert */}
      {showSuccessToast && (
        <div className="maintenance-toast glass-panel animated-fade-in">
          <ShieldCheck size={18} className="toast-success-icon" />
          <span>Maintenance request submitted successfully!</span>
        </div>
      )}

      {/* Main Grid: Left is forms, Right is tickets table */}
      <section className="maintenance-grid grid-container">
        
        {/* Submit Ticket Form */}
        <div className="ticket-form-card glass-panel">
          <div className="card-header-row">
            <div className="title-icon-group">
              <Plus className="sec-icon" size={18} />
              <h3>File Maintenance Report</h3>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="ticket-form">
            <div className="form-group">
              <label htmlFor="ticket-zone">Select Building Zone</label>
              <select 
                id="ticket-zone"
                className="form-control"
                value={formZone}
                onChange={(e) => setFormZone(e.target.value)}
              >
                {zones.map(z => (
                  <option key={z.id} value={z.name}>{z.name} ({z.floor})</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ticket-priority">Priority Level</label>
              <select 
                id="ticket-priority"
                className="form-control"
                value={formPriority}
                onChange={(e) => setFormPriority(e.target.value)}
              >
                <option value="low">Low - Routine Check</option>
                <option value="medium">Medium - Operational Concern</option>
                <option value="high">High - Immediate Action Needed</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ticket-issue">Issue Description</label>
              <textarea 
                id="ticket-issue"
                rows="4"
                className="form-control text-area-control"
                placeholder="Describe the defect, e.g. 'Air conditioner fan making loud rattling noise' or 'Sink tap dripping'."
                value={formIssue}
                onChange={(e) => setFormIssue(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-submit-ticket" id="btn-submit-maintenance">
              <Wrench size={16} />
              <span>Submit Operations Ticket</span>
            </button>
          </form>
        </div>

        {/* Tickets Tracking list */}
        <div className="tickets-list-card glass-panel">
          <div className="card-header-row">
            <div className="title-icon-group">
              <ClipboardList className="sec-icon" size={18} />
              <h3>Operations & Maintenance Logs ({maintenanceTickets.length})</h3>
            </div>
          </div>

          <div className="tickets-table-container">
            {maintenanceTickets.length === 0 ? (
              <div className="no-tickets-state">
                <CheckCircle2 size={40} className="normal-icon" />
                <p>No operational logs recorded. All hardware reports clean.</p>
              </div>
            ) : (
              <table className="tickets-table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Details</th>
                    <th>Zone</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th className="actions-header">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {maintenanceTickets.map((ticket) => (
                    <tr key={ticket.id} className={`ticket-tr status-${ticket.status.toLowerCase().replace(' ', '-')}`}>
                      <td>
                        <span className={`badge-type ${ticket.type === 'Auto' ? 'auto' : 'manual'}`}>
                          {ticket.type}
                        </span>
                      </td>
                      <td className="ticket-details-td">
                        <div className="ticket-issue-text">{ticket.issue}</div>
                        <div className="ticket-date-text">Logged: {ticket.createdTime}</div>
                      </td>
                      <td>
                        <span className="ticket-zone-tag">{ticket.zone}</span>
                      </td>
                      <td>{getPriorityBadge(ticket.priority)}</td>
                      <td>
                        <span className={`badge-ticket-status status-${ticket.status.toLowerCase().replace(' ', '-')}`}>
                          {ticket.status}
                        </span>
                      </td>
                      <td className="ticket-actions-td">
                        {ticket.status === 'Pending' && (
                          <button 
                            onClick={() => updateTicketStatus(ticket.id, 'In Progress')}
                            className="btn btn-action btn-in-progress"
                            title="Dispatch maintenance team"
                          >
                            <Clock size={12} />
                            <span>Dispatch</span>
                          </button>
                        )}
                        {ticket.status === 'In Progress' && (
                          <button 
                            onClick={() => updateTicketStatus(ticket.id, 'Resolved')}
                            className="btn btn-action btn-resolve"
                            title="Mark ticket resolved"
                          >
                            <CheckCircle2 size={12} />
                            <span>Resolve</span>
                          </button>
                        )}
                        {ticket.status === 'Resolved' && (
                          <span className="resolved-checkmark">✓ Closed</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
