import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { OperationsService } from './operations.service.js';

@Controller('operations')
export class OperationsController {
  constructor(private readonly ops: OperationsService) {}

  @Get('finance-summary')
  getFinanceSummary() {
    return this.ops.getFinanceSummary();
  }

  @Get()
  getAll() {
    return this.ops.getAll();
  }

  @Post('qa/:jobId')
  saveQa(@Param('jobId') jobId: string, @Body() body: { passed: boolean; note: string }) {
    return this.ops.saveQa(jobId, body.passed, body.note);
  }

  @Post('logistics/:orderId')
  saveLogistics(@Param('orderId') orderId: string, @Body() body: { carrier: string; waybill: string; dispatched: boolean }) {
    return this.ops.saveLogistics(orderId, body.carrier, body.waybill, body.dispatched);
  }

  @Post('concierge')
  addConcierge(@Body() body: { customerId: string; customerName: string; phone: string; notes: string }) {
    return this.ops.addConcierge(body);
  }

  @Patch('hr/:staffId/toggle')
  toggleHr(@Param('staffId') staffId: string) {
    return this.ops.toggleHrStatus(staffId);
  }

  @Post('marketing')
  addCampaign(@Body() body: { title: string; city: string; date: string }) {
    return this.ops.addCampaign(body);
  }

  @Post('marketing/:id/rsvp')
  rsvpCampaign(@Param('id') id: string) {
    return this.ops.rsvpCampaign(id);
  }

  @Post('investors')
  addInvestor(@Body() body: any) {
    return this.ops.addInvestor(body);
  }

  @Post('vendors')
  addVendor(@Body() body: any) {
    return this.ops.addVendorListing(body);
  }
  @Post('looms')
  addLoom(@Body() body: any) {
    return this.ops.addLoomBatch(body);
  }

  @Patch('looms/:id/advance')
  advanceLoom(@Param('id') id: string) {
    return this.ops.advanceLoomBatch(id);
  }

  @Patch('vendors/:id/toggle')
  toggleVendor(@Param('id') id: string) {
    return this.ops.toggleVendorApproval(id);
  }
  @Post('visitors')
  trackVisitor(@Body() body: { increment?: boolean }) {
    return this.ops.recordVisit(body?.increment !== false);
  }

  @Post('material-lots')
  addMaterialLot(@Body() body: any) {
    return this.ops.addMaterialLot(body);
  }

  @Patch('jobs/:jobId/labor')
  recordJobLabor(@Param('jobId') jobId: string, @Body() body: any) {
    return this.ops.recordJobLabor(jobId, body);
  }

  @Patch('hr/:staffId/assign')
  assignDesk(@Param('staffId') staffId: string, @Body() body: { department: string; shift: string }) {
    return this.ops.assignStaffDesk(staffId, body);
  }

  @Post('resources')
  addResource(@Body() body: { code: string; name: string; resourceType: string; locationRoom: string }) {
    return this.ops.addStudioResource(body);
  }

  @Patch('resources/:id/toggle')
  toggleResource(@Param('id') id: string) {
    return this.ops.toggleStudioResource(id);
  }

  @Get('studio-gallery')
  getStudioGallery() {
    return this.ops.getStudioGallery();
  }

  @Post('studio-gallery')
  saveStudioGallery(@Body() body: any) {
    return this.ops.saveStudioGallery(body);
  }
}
